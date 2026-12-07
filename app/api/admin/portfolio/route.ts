import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-session";
import { getPortfolioData, savePortfolioData } from "@/lib/portfolio-store";
import type { PortfolioData } from "@/lib/portfolio-types";
import { revalidatePortfolioRoutes } from "@/lib/revalidate-portfolio";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const data = await getPortfolioData();
  return NextResponse.json({ data });
}

export async function PUT(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ message: "Invalid portfolio update payload." }, { status: 400 });
  }

  const { data: incoming, section, detail } = body as {
    data?: Partial<PortfolioData>;
    section?: string;
    detail?: string;
  };

  if (!incoming || typeof incoming !== "object") {
    return NextResponse.json({ message: "Missing portfolio data payload." }, { status: 400 });
  }

  const current = await getPortfolioData();
  const nextData: PortfolioData = {
    ...current,
    ...incoming,
    profile: incoming.profile ? { ...current.profile, ...incoming.profile } : current.profile,
    contactDetails: incoming.contactDetails
      ? { ...current.contactDetails, ...incoming.contactDetails }
      : current.contactDetails,
    educationDetails: incoming.educationDetails
      ? { ...current.educationDetails, ...incoming.educationDetails }
      : current.educationDetails,
    skillGroups: incoming.skillGroups
      ? {
          ecommerce: incoming.skillGroups.ecommerce ?? current.skillGroups.ecommerce,
          qa: incoming.skillGroups.qa ?? current.skillGroups.qa,
        }
      : current.skillGroups,
    cms: incoming.cms ? { ...current.cms, ...incoming.cms } : current.cms,
    seo: incoming.seo ? { ...current.seo, ...incoming.seo } : current.seo,
  };

  const result = await savePortfolioData(nextData, {
    section: section?.trim() || "Portfolio Content",
    detail: detail?.trim() || "Saved changes from Admin Dashboard",
  });

  revalidatePortfolioRoutes();

  return NextResponse.json({
    ok: true,
    data: result.data,
    persistedToDisk: result.persistedToDisk,
  });
}
