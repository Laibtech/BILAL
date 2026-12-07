import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-session";
import {
  getActivityLog,
  getAnalyticsSummary,
  getInquiries,
  getPortfolioData,
  getStorageDiagnostics,
} from "@/lib/portfolio-store";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [portfolio, inquiries, activity, analytics, diagnostics] = await Promise.all([
    getPortfolioData(),
    getInquiries(),
    getActivityLog(),
    getAnalyticsSummary(),
    getStorageDiagnostics(),
  ]);

  return (
    <AdminDashboardClient
      initialPortfolio={portfolio}
      initialInquiries={inquiries}
      initialActivity={activity}
      initialAnalytics={analytics}
      diskWritable={diagnostics.diskWritable}
      dbLabel={
        diagnostics.dbConnected
          ? `Supabase · ${diagnostics.dbHost}`
          : "Supabase (Check Env)"
      }
      dbConnected={diagnostics.dbConnected}
      adminEmail={session.email}
    />
  );
}
