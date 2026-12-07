import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { createInquiry, getInquiries } from "@/lib/portfolio-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const inquiries = await getInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid inquiry payload." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const service = typeof payload.service === "string" ? payload.service.trim() : "";
  const budget = typeof payload.budget === "string" ? payload.budget.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  const notes = typeof payload.notes === "string" ? payload.notes.trim() : "";

  if (name.length < 2 || !email || !service || message.length < 5) {
    return NextResponse.json(
      { message: "Name, email, service, and project details are required." },
      { status: 400 },
    );
  }

  const result = await createInquiry({
    name,
    email,
    phone,
    service,
    budget,
    message,
    notes,
    source: "manual",
  });

  return NextResponse.json(
    { ok: true, inquiry: result.inquiry, persistedToDisk: result.persistedToDisk },
    { status: 201 },
  );
}
