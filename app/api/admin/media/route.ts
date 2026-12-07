import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { appendActivity } from "@/lib/portfolio-store";

const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

export interface MediaAssetItem {
  name: string;
  url: string;
  source: "upload" | "builtin";
  sizeBytes: number;
  updatedAt: string;
}

async function listImagesInDir(
  dirPath: string,
  urlPrefix: string,
  source: "upload" | "builtin",
): Promise<MediaAssetItem[]> {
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
          url: `${urlPrefix}/${name}`,
          source,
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

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const publicDir = path.join(process.cwd(), "public");
  const [uploads, builtin] = await Promise.all([
    listImagesInDir(path.join(publicDir, "uploads"), "/uploads", "upload"),
    listImagesInDir(path.join(publicDir, "images"), "/images", "builtin"),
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
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(path.join(uploadsDir, fileName), Buffer.from(arrayBuffer));
  } catch {
    return NextResponse.json(
      { message: "Could not write uploaded image to disk." },
      { status: 500 },
    );
  }

  const url = `/uploads/${fileName}`;
  await appendActivity({
    action: "Uploaded",
    section: "Media Library",
    detail: `Uploaded ${fileName}`,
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

  const { searchParams } = new URL(request.url);
  const rawName = searchParams.get("name")?.trim() || "";
  const safeName = path.basename(rawName);
  if (!safeName || safeName !== rawName || safeName.includes("..")) {
    return NextResponse.json({ message: "Invalid file name." }, { status: 400 });
  }

  const targetPath = path.join(process.cwd(), "public", "uploads", safeName);
  try {
    await fs.unlink(targetPath);
  } catch {
    return NextResponse.json(
      { message: "Uploaded file not found or cannot be deleted." },
      { status: 404 },
    );
  }

  await appendActivity({
    action: "Deleted",
    section: "Media Library",
    detail: `Removed uploaded file ${safeName}`,
  });

  return NextResponse.json({ ok: true });
}
