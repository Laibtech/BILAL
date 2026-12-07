import { NextResponse } from "next/server";
import { createInquiry } from "@/lib/portfolio-store";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 14_000) {
    return NextResponse.json({ message: "Inquiry payload too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid inquiry." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const honeypot = typeof payload.company === "string" ? payload.company.trim() : "";
  if (honeypot) {
    return NextResponse.json({ message: "Blocked." }, { status: 400 });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
  const service = typeof payload.service === "string" ? payload.service.trim() : "";
  const budget = typeof payload.budget === "string" ? payload.budget.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  if (name.length < 2 || name.length > 100) {
    return NextResponse.json({ message: "Invalid name." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    return NextResponse.json({ message: "Invalid email." }, { status: 400 });
  }
  if (!service || message.length < 20 || message.length > 5000) {
    return NextResponse.json({ message: "Invalid inquiry details." }, { status: 400 });
  }

  const result = await createInquiry({
    name,
    email,
    phone,
    service,
    budget,
    message,
    source: "contact_form",
  });

  return NextResponse.json({ ok: true, id: result.inquiry.id }, { status: 201 });
}
