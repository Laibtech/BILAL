import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";
import { ExperienceTimeline } from "@/components/sections/experience-timeline";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/experience");
}

export default async function ExperiencePage() {
  const portfolio = await getPortfolioData();
  return (
    <main className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "Experience", path: "/experience" },
        ])}
      />
      <PageHeading
        eyebrow="EXPERIENCE"
        title="A career across quality & commerce."
        description="Professional experience spanning software quality assurance and Amazon marketplace work."
      />
      <ExperienceTimeline items={portfolio.experience} />
    </main>
  );
}
