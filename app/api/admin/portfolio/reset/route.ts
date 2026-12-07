import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { resetPortfolioData } from "@/lib/portfolio-store";
import { revalidatePortfolioRoutes } from "@/lib/revalidate-portfolio";

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const result = await resetPortfolioData();
  revalidatePortfolioRoutes();

  return NextResponse.json({
    ok: true,
    data: result.data,
    persistedToDisk: result.persistedToDisk,
  });
}
