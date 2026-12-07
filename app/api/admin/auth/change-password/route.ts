import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { updateAdminPassword } from "@/lib/admin-users";
import { appendActivity } from "@/lib/portfolio-store";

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
    return NextResponse.json({ message: "Invalid payload." }, { status: 400 });
  }

  const { currentPassword, newPassword } = body as {
    currentPassword?: unknown;
    newPassword?: unknown;
  };

  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return NextResponse.json(
      { message: "Both current and new passwords are required." },
      { status: 400 },
    );
  }

  if (newPassword.length < 8) {
    return NextResponse.json(
      { message: "New password must be at least 8 characters long." },
      { status: 400 },
    );
  }

  const result = await updateAdminPassword(
    session.email,
    currentPassword,
    newPassword,
  );
  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: 400 });
  }

  await appendActivity({
    action: "Security",
    section: "Admin Account",
    detail: `Updated password for ${session.email}`,
  });

  return NextResponse.json({ ok: true, message: result.message });
}
