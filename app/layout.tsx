import type { Metadata } from "next";
import Script from "next/script";
import { Anton, Inter } from "next/font/google";
import { PublicChrome } from "@/components/layout/public-chrome";
import { ScrollReset } from "@/components/layout/scroll-reset";
import { getPortfolioData } from "@/lib/portfolio-store";
import { buildRootMetadata } from "@/lib/seo";
import "./globals.css";

const antonFont = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const interFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const portfolio = await getPortfolioData();
  return buildRootMetadata(portfolio);
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const portfolio = await getPortfolioData();
  return (
    <html lang="en" className={`${antonFont.variable} ${interFont.variable}`}>
      <body suppressHydrationWarning>
        <Script id="scroll-top-init" strategy="beforeInteractive">
          {`try{if('scrollRestoration' in history)history.scrollRestoration='manual';var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if((nav&&nav.type==='reload')||!location.hash){if(nav&&nav.type==='reload'&&location.hash){history.replaceState(null,'',location.pathname+location.search);}window.scrollTo(0,0);document.documentElement.scrollTop=0;}}catch(e){}`}
        </Script>
        <ScrollReset />
        <PublicChrome
          contactDetails={portfolio.contactDetails}
          wordmark={portfolio.cms.brand.wordmark}
          logoUrl={portfolio.cms.brand.logoUrl}
          footerCopyright={portfolio.cms.brand.footerCopyright}
        >
          {children}
        </PublicChrome>
      </body>
    </html>
  );
}
