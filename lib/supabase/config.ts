import type { User } from "@supabase/supabase-js";

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";

  return {
    url,
    anonKey,
    serviceRoleKey,
    adminEmail,
    isConfigured: Boolean(url && anonKey),
    isAdminConfigured: Boolean(url && serviceRoleKey),
  };
}

export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === "admin") return true;
  const { adminEmail } = getSupabaseConfig();
  if (adminEmail && user.email?.toLowerCase() === adminEmail) return true;
  return false;
}
