import type { Metadata } from "next";
import { PageHeading } from "@/components/ui/page-heading";
import { ServicesExperience } from "@/components/sections/services-experience";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildBreadcrumbStructuredData, buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildPageMetadata(portfolio, "/services");
}

export default async function ServicesPage() {
  const portfolio = await getPortfolioData();
  return (
    <main className="min-h-screen">
      <JsonLd
        data={buildBreadcrumbStructuredData(portfolio, [
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <PageHeading
        eyebrow="SERVICES"
        title="Support for the work behind the growth."
        description="Focused Amazon and marketplace services, selected to fit your account, goals and current stage."
      />
      <ServicesExperience
        items={portfolio.serviceAreas}
        whatsappNumber={portfolio.contactDetails.whatsappNumber}
      />
    </main>
  );
}
