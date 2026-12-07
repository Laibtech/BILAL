import type { MetadataRoute } from "next";
import { getPortfolioData } from "@/lib/portfolio-store";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { seo, profile } = await getPortfolioData();
  return {
    name: `${profile.fullName} — ${profile.roleTitle}`,
    short_name: seo.siteName || profile.fullName,
    description: seo.defaultDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#171b23",
    theme_color: "#171b23",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
