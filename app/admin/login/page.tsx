import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import { ensureAdminUserSeeded } from "@/lib/admin-users";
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

  try {
    await ensureAdminUserSeeded();
  } catch (err) {
    console.error("Failed seeding admin_users:", err);
  }

  const params = await searchParams;
  return <AdminLoginForm nextPath={params.next || "/admin"} />;
}
