import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import {
  getActivityLog,
  getAnalyticsSummary,
  getInquiries,
  getPortfolioData,
  getStorageDiagnostics,
} from "@/lib/portfolio-store";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const [portfolio, inquiries, activity, analytics, diagnostics] = await Promise.all([
    getPortfolioData(),
    getInquiries(),
    getActivityLog(),
    getAnalyticsSummary(),
    getStorageDiagnostics(),
  ]);

  return NextResponse.json({
    portfolio,
    inquiries,
    activity,
    analytics,
    diagnostics,
  });
}
