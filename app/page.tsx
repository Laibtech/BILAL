import type { Metadata } from "next";
import { HomePage } from "@/components/sections/home-sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildPageMetadata, buildPortfolioStructuredData } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  return buildPageMetadata(data, "/");
}

export default async function Page() {
  const data = await getPortfolioData();
  return (
    <>
      <JsonLd data={buildPortfolioStructuredData(data)} />
      <HomePage data={data} />
    </>
  );
}
