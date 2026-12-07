import { revalidatePath } from "next/cache";

const PUBLIC_PATHS = [
  "/",
  "/about",
  "/services",
  "/experience",
  "/skills",
  "/achievements",
  "/contact",
  "/resume",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
];

export function revalidatePortfolioRoutes() {
  revalidatePath("/", "layout");
  for (const path of PUBLIC_PATHS) {
    revalidatePath(path);
  }
}
