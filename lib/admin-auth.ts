import crypto from "node:crypto";

export const ADMIN_SESSION_COOKIE = "arb_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  email: string;
  name: string;
  exp: number;
}

export function getAdminConfig() {
  const email = process.env.ADMIN_EMAIL?.trim() || "admin@abdulraufbilal.com";
  const password = process.env.ADMIN_PASSWORD?.trim() || "bilal-admin-2026";
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    crypto
      .createHash("sha256")
      .update(`arb-portfolio-session:${email}:${password}`)
      .digest("hex");

  const isDefaultCredentials =
    !process.env.ADMIN_EMAIL?.trim() && !process.env.ADMIN_PASSWORD?.trim();

  return { email, password, secret, isDefaultCredentials };
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(email: string): string {
  const { secret } = getAdminConfig();
  const payload: AdminSessionPayload = {
    email,
    name: "Abdul Rauf Bilal",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const { secret } = getAdminConfig();
  const expectedSig = signPayload(encoded, secret);

  const sigBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expectedSig, "utf8");
  if (sigBuffer.length !== expectedBuffer.length) return null;
  if (!crypto.timingSafeEqual(sigBuffer, expectedBuffer)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as AdminSessionPayload;
    if (!parsed || typeof parsed.email !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function verifyCredentials(email: string, password: string): boolean {
  const config = getAdminConfig();
  const emailMatch =
    email.trim().toLowerCase() === config.email.toLowerCase();
  const inputPassBuf = Buffer.from(password, "utf8");
  const expectedPassBuf = Buffer.from(config.password, "utf8");
  if (inputPassBuf.length !== expectedPassBuf.length) {
    return false;
  }
  return emailMatch && crypto.timingSafeEqual(inputPassBuf, expectedPassBuf);
}

export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  return request.url.startsWith("https://");
}

export function getSessionCookieOptions(maxAge = SESSION_TTL_SECONDS, secure = false) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge,
  };
}
