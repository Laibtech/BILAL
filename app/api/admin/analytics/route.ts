import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { clearAnalyticsEvents } from "@/lib/portfolio-store";

export async function DELETE() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await clearAnalyticsEvents();
  return NextResponse.json({ ok: true });
}
