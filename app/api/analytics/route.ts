import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { recordAnalyticsEvent } from "@/lib/portfolio-store";

export async function POST(request: Request) {
  // Ignore traffic from the logged-in site owner previewing their own site
  const adminSession = await getAdminSession();
  if (adminSession) {
    return NextResponse.json({ ok: true, skipped: "admin_session" });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const { eventType, path, referrer } = body as {
    eventType?: unknown;
    path?: unknown;
    referrer?: unknown;
  };

  if (eventType !== "pageview" && eventType !== "whatsapp_click") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const cleanPath = typeof path === "string" ? path.trim() : "/";
  if (!cleanPath.startsWith("/") || cleanPath.startsWith("/admin")) {
    return NextResponse.json({ ok: true });
  }

  await recordAnalyticsEvent({
    eventType,
    path: cleanPath,
    referrer: typeof referrer === "string" ? referrer : "",
  });

  return NextResponse.json({ ok: true });
}
