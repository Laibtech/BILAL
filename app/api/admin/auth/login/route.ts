import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  getSessionCookieOptions,
  isHttpsRequest,
} from "@/lib/admin-auth";
import { authenticateAdmin } from "@/lib/admin-users";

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

  const user = await authenticateAdmin(emailStr, passwordStr);
  if (!user) {
    return NextResponse.json(
      { message: "Invalid admin credentials. Please check and try again." },
      { status: 401 },
    );
  }

  const token = createSessionToken(user.email);
  const response = NextResponse.json({
    ok: true,
    user,
  });
  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    token,
    getSessionCookieOptions(undefined, isHttpsRequest(request)),
  );
  return response;
}
