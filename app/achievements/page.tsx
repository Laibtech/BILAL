import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";
import { AchievementsGrid } from "@/components/sections/achievements-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/achievements");
}

export default async function AchievementsPage() {
  const portfolio = await getPortfolioData();
  return (
    <main className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "Achievements", path: "/achievements" },
        ])}
      />
      <PageHeading
        eyebrow="SELECTED ACHIEVEMENTS"
        title="Results, with the context they deserve."
        description="A selection of supplied portfolio results across advertising efficiency and marketplace performance."
      />
      <AchievementsGrid items={portfolio.achievements} />
    </main>
  );
}
