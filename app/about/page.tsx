import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";
import { AboutProfile } from "@/components/sections/about-profile";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/about");
}

export default async function AboutPage() {
  const portfolio = await getPortfolioData();
  return (
    <main className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <PageHeading
        eyebrow="ABOUT"
        title="A practical blend of commerce & technology."
        description="A professional practice built around marketplace growth, software quality and a considered approach to both."
      />
      <AboutProfile
        education={portfolio.educationDetails}
        whatsappNumber={portfolio.contactDetails.whatsappNumber}
        aboutContent={portfolio.cms.aboutContent}
      />
    </main>
  );
}
