import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { appendActivity } from "@/lib/portfolio-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { message: "Supabase client is not configured." },
      { status: 503 },
    );
  }

  const { error: verifyErr } = await supabase.auth.signInWithPassword({
    email: session.email,
    password: currentPassword,
  });

  if (verifyErr) {
    return NextResponse.json(
      { message: "Current password is incorrect." },
      { status: 400 },
    );
  }

  const { error: updateErr } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateErr) {
    return NextResponse.json(
      { message: updateErr.message || "Could not update password." },
      { status: 400 },
    );
  }

  await appendActivity({
    action: "Security",
    section: "Admin Account",
    detail: `Updated Supabase Auth password for ${session.email}`,
  });

  return NextResponse.json({
    ok: true,
    message: "Admin password updated in Supabase Auth.",
  });
}
