import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { deleteInquiry, updateInquiry } from "@/lib/portfolio-store";
import type { InquiryStatus } from "@/lib/portfolio-types";

const ALLOWED_STATUSES = new Set<InquiryStatus>([
  "new",
  "in_progress",
  "replied",
  "archived",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid update payload." }, { status: 400 });
  }

  const { status, notes } = body as { status?: unknown; notes?: unknown };

  if (status !== undefined && (typeof status !== "string" || !ALLOWED_STATUSES.has(status as InquiryStatus))) {
    return NextResponse.json({ message: "Invalid inquiry status." }, { status: 400 });
  }
  if (notes !== undefined && typeof notes !== "string") {
    return NextResponse.json({ message: "Invalid notes format." }, { status: 400 });
  }

  const result = await updateInquiry(id, {
    status: status as InquiryStatus | undefined,
    notes: typeof notes === "string" ? notes.slice(0, 2000) : undefined,
  });

  if (!result.inquiry) {
    return NextResponse.json({ message: "Inquiry not found." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    inquiry: result.inquiry,
    persistedToDisk: result.persistedToDisk,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await deleteInquiry(id);
  if (!result.deleted) {
    return NextResponse.json({ message: "Inquiry not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, persistedToDisk: result.persistedToDisk });
}
