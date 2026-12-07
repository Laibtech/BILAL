import { isAdminUser } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AdminSessionPayload {
  id: string;
  email: string;
  name: string;
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !isAdminUser(user) || !user?.email) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    name:
      (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
      "Abdul Rauf Bilal",
  };
}
