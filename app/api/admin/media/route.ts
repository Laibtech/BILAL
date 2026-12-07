import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { appendActivity } from "@/lib/portfolio-store";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const STORAGE_BUCKET = "portfolio-media";
const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export interface MediaAssetItem {
  name: string;
  url: string;
  source: "upload" | "builtin";
  sizeBytes: number;
  updatedAt: string;
}

async function listBuiltinImages(): Promise<MediaAssetItem[]> {
  const dirPath = path.join(process.cwd(), "public", "images");
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const files = entries
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .filter((name) => ALLOWED_EXTENSIONS.has(path.extname(name).toLowerCase()));

    const items = await Promise.all(
      files.map(async (name) => {
        const stat = await fs.stat(path.join(dirPath, name));
        return {
          name,
          url: `/images/${name}`,
          source: "builtin" as const,
          sizeBytes: stat.size,
          updatedAt: stat.mtime.toISOString(),
        };
      }),
    );

    return items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  } catch {
    return [];
  }
}

async function listSupabaseMedia(): Promise<MediaAssetItem[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  try {
    const { data, error } = await admin.storage.from(STORAGE_BUCKET).list("", {
      limit: 100,
      sortBy: { column: "created_at", order: "desc" },
    });
    if (error || !data) return [];

    return data
      .filter(
        (obj) =>
          obj.name &&
          obj.name !== ".emptyFolderPlaceholder" &&
          ALLOWED_EXTENSIONS.has(path.extname(obj.name).toLowerCase()),
      )
      .map((obj) => {
        const { data: pub } = admin.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(obj.name);
        const metaSize = Number(
          (obj.metadata as { size?: number } | null)?.size ?? 0,
        );
        return {
          name: obj.name,
          url: pub.publicUrl,
          source: "upload" as const,
          sizeBytes: metaSize,
          updatedAt: obj.updated_at || obj.created_at || new Date().toISOString(),
        };
      });
  } catch {
    return [];
  }
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [uploads, builtin] = await Promise.all([
    listSupabaseMedia(),
    listBuiltinImages(),
  ]);

  return NextResponse.json({
    images: [...uploads, ...builtin],
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      {
        message:
          "Supabase Storage is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ message: "Please select an image file." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { message: "Image size must be between 1 byte and 5MB." },
      { status: 400 },
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      { message: "Only PNG, JPG, JPEG, and WEBP images are allowed." },
      { status: 400 },
    );
  }

  const safeBase =
    path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "image";
  const fileName = `${safeBase}-${crypto.randomUUID().slice(0, 6)}${ext}`;
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadErr } = await admin.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, Buffer.from(arrayBuffer), {
      contentType,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json(
      { message: uploadErr.message || "Supabase Storage upload failed." },
      { status: 500 },
    );
  }

  const { data: pub } = admin.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(fileName);
  const url = pub.publicUrl;

  await appendActivity({
    action: "Uploaded",
    section: "Media Library",
    detail: `Uploaded ${fileName} to Supabase Storage`,
  });

  const item: MediaAssetItem = {
    name: fileName,
    url,
    source: "upload",
    sizeBytes: file.size,
    updatedAt: new Date().toISOString(),
  };

  return NextResponse.json({ ok: true, url, name: fileName, item }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { message: "Supabase Storage is not configured." },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const rawName = searchParams.get("name")?.trim() || "";
  const safeName = path.basename(rawName);
  if (!safeName || safeName !== rawName || safeName.includes("..")) {
    return NextResponse.json({ message: "Invalid file name." }, { status: 400 });
  }

  const { error } = await admin.storage.from(STORAGE_BUCKET).remove([safeName]);
  if (error) {
    return NextResponse.json(
      { message: error.message || "Could not delete file from Supabase Storage." },
      { status: 500 },
    );
  }

  await appendActivity({
    action: "Deleted",
    section: "Media Library",
    detail: `Removed ${safeName} from Supabase Storage`,
  });

  return NextResponse.json({ ok: true });
}
