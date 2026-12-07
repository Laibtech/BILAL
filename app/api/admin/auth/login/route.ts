import { NextResponse } from "next/server";
import { getSupabaseConfig, isAdminUser } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid login payload." }, { status: 400 });
  }

  const { email, password } = body as { email?: unknown; password?: unknown };
  const emailStr = typeof email === "string" ? email.trim() : "";
  const passwordStr = typeof password === "string" ? password : "";

  if (!emailStr || !passwordStr) {
    return NextResponse.json(
      { message: "Please enter both email and password." },
      { status: 400 },
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase || !getSupabaseConfig().isConfigured) {
    return NextResponse.json(
      {
        message:
          "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
      { status: 503 },
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailStr,
    password: passwordStr,
  });

  if (error || !data.user) {
    return NextResponse.json(
      { message: error?.message || "Invalid admin credentials." },
      { status: 401 },
    );
  }

  if (!isAdminUser(data.user)) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { message: "This account does not have admin permissions." },
      { status: 403 },
    );
  }

  return NextResponse.json({
    ok: true,
    user: {
      email: data.user.email,
      name:
        (typeof data.user.user_metadata?.name === "string" &&
          data.user.user_metadata.name) ||
        "Abdul Rauf Bilal",
    },
  });
}
