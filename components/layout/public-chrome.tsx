"use client";

import { usePathname } from "next/navigation";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { WhatsAppFloat } from "@/components/layout/whatsapp-float";
import { AnalyticsTracker } from "@/components/layout/analytics-tracker";
import type { ContactDetails } from "@/lib/portfolio-types";

export function PublicChrome({
  children,
  contactDetails,
  wordmark,
  logoUrl,
  footerCopyright,
}: {
  children: React.ReactNode;
  contactDetails?: ContactDetails;
  wordmark?: string;
  logoUrl?: string;
  footerCopyright?: string;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <AnalyticsTracker />
      <SiteNavbar
        whatsappNumber={contactDetails?.whatsappNumber}
        wordmark={wordmark}
        logoUrl={logoUrl}
      />
      {children}
      <SiteFooter contactDetails={contactDetails} footerCopyright={footerCopyright} />
      <WhatsAppFloat whatsappNumber={contactDetails?.whatsappNumber} />
    </>
  );
}
