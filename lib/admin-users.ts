import type { RowDataPacket } from "mysql2/promise";
import { ensureDbSchema, getDbPool } from "@/lib/db";
import {
  getAdminConfig,
  hashPassword,
  verifyCredentials,
  verifyPasswordHash,
} from "@/lib/admin-auth";

export async function ensureAdminUserSeeded(): Promise<void> {
  await ensureDbSchema();
  const pool = getDbPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM admin_users LIMIT 1",
  );
  if (rows.length === 0) {
    const config = getAdminConfig();
    const now = new Date();
    await pool.query(
      `INSERT INTO admin_users (email, name, password_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [config.email.toLowerCase(), "Abdul Rauf Bilal", hashPassword(config.password), now, now],
    );
  }
}

export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<{ email: string; name: string } | null> {
  const cleanEmail = email.trim().toLowerCase();
  try {
    await ensureAdminUserSeeded();
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT email, name, password_hash FROM admin_users WHERE email = ? LIMIT 1",
      [cleanEmail],
    );
    if (rows.length === 0) return null;
    const row = rows[0];
    const ok = verifyPasswordHash(password, String(row.password_hash));
    if (!ok) return null;
    return { email: String(row.email), name: String(row.name) };
  } catch (err) {
    console.error("MySQL admin auth fallback:", err);
    if (verifyCredentials(cleanEmail, password)) {
      return { email: cleanEmail, name: "Abdul Rauf Bilal" };
    }
    return null;
  }
}

export async function updateAdminPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; message: string }> {
  const cleanEmail = email.trim().toLowerCase();
  await ensureAdminUserSeeded();
  const pool = getDbPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, password_hash FROM admin_users WHERE email = ? LIMIT 1",
    [cleanEmail],
  );
  if (rows.length === 0) {
    return { ok: false, message: "Admin account not found in database." };
  }
  const row = rows[0];
  if (!verifyPasswordHash(currentPassword, String(row.password_hash))) {
    return { ok: false, message: "Current password is incorrect." };
  }
  await pool.query(
    "UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?",
    [hashPassword(newPassword), new Date(), row.id],
  );
  return { ok: true, message: "Admin password updated in MySQL." };
}
