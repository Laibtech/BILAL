import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";
import { SkillsTabs } from "@/components/sections/skills-tabs";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/skills");
}

export default async function SkillsPage() {
  const portfolio = await getPortfolioData();
  return (
    <main className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "Skills & Tools", path: "/skills" },
        ])}
      />
      <PageHeading
        eyebrow="SKILLS & TOOLS"
        title="The right tools for thoughtful work."
        description="A practical toolkit across Amazon marketplace operations and software quality assurance."
      />
      <SkillsTabs
        groups={portfolio.skillGroups}
        whatsappNumber={portfolio.contactDetails.whatsappNumber}
      />
    </main>
  );
}
