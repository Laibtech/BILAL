import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";

const globalForAdmin = globalThis as typeof globalThis & {
  __arbSupabaseAdmin?: SupabaseClient;
  __arbSupabaseAdminKey?: string;
};

export function createSupabaseAdminClient(): SupabaseClient | null {
  const { url, serviceRoleKey } = getSupabaseConfig();
  if (!url || !serviceRoleKey) return null;

  const cacheKey = `${url}:${serviceRoleKey.slice(0, 12)}`;
  if (!globalForAdmin.__arbSupabaseAdmin || globalForAdmin.__arbSupabaseAdminKey !== cacheKey) {
    globalForAdmin.__arbSupabaseAdminKey = cacheKey;
    globalForAdmin.__arbSupabaseAdmin = createClient(url, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return globalForAdmin.__arbSupabaseAdmin;
}

export function createSupabasePublicClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
