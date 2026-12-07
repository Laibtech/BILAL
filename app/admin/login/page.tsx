import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const { isConfigured } = getSupabaseConfig();
  return (
    <AdminLoginForm
      nextPath={params.next || "/admin"}
      supabaseConfigured={isConfigured}
    />
  );
}
