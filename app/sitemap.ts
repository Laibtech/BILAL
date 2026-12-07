import type { MetadataRoute } from "next";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

const ROUTE_PRIORITIES: Record<string, { changeFrequency: "weekly" | "monthly"; priority: number }> = {
  "/": { changeFrequency: "weekly", priority: 1.0 },
  "/services": { changeFrequency: "weekly", priority: 0.9 },
  "/about": { changeFrequency: "monthly", priority: 0.85 },
  "/experience": { changeFrequency: "monthly", priority: 0.85 },
  "/achievements": { changeFrequency: "monthly", priority: 0.85 },
  "/skills": { changeFrequency: "monthly", priority: 0.8 },
  "/contact": { changeFrequency: "monthly", priority: 0.8 },
  "/resume": { changeFrequency: "monthly", priority: 0.75 },
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { seo, updatedAt } = await getPortfolioData();
  if (!seo.allowIndexing) return [];

  const baseUrl = seo.siteUrl.replace(/\/+$/, "");
  const lastModified = new Date(updatedAt || Date.now());

  return seo.pages
    .filter((page) => !page.noIndex)
    .map((page) => {
      const cfg = ROUTE_PRIORITIES[page.path] ?? {
        changeFrequency: "monthly" as const,
        priority: 0.7,
      };
      return {
        url: page.path === "/" ? baseUrl : `${baseUrl}${page.path}`,
        lastModified,
        changeFrequency: cfg.changeFrequency,
        priority: cfg.priority,
      };
    });
}
