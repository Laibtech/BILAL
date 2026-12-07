import type { Metadata } from "next";
import type { PortfolioData, SeoPageKey } from "@/lib/portfolio-types";

function normalizeSiteUrl(rawUrl: string): string {
  const cleaned = rawUrl.trim().replace(/\/+$/, "");
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    return cleaned;
  }
  return "https://abdulraufbilal.com";
}

export function buildRootMetadata(portfolio: PortfolioData): Metadata {
  const { seo, profile } = portfolio;
  const siteUrl = normalizeSiteUrl(seo.siteUrl);

  const verification: Metadata["verification"] = {};
  if (seo.googleSiteVerification.trim()) {
    verification.google = seo.googleSiteVerification.trim();
  }
  if (seo.bingSiteVerification.trim()) {
    verification.other = { "msvalidate.01": seo.bingSiteVerification.trim() };
  }

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: seo.defaultTitle,
      template: seo.titleTemplate || `%s | ${profile.fullName}`,
    },
    description: seo.defaultDescription,
    keywords: seo.keywords,
    authors: [{ name: profile.fullName, url: siteUrl }],
    creator: profile.fullName,
    publisher: profile.fullName,
    alternates: {
      canonical: "/",
    },
    robots: seo.allowIndexing
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      title: seo.ogTitle || seo.defaultTitle,
      description: seo.ogDescription || seo.defaultDescription,
      url: siteUrl,
      siteName: seo.siteName || profile.fullName,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: seo.ogTitle || seo.defaultTitle,
      description: seo.ogDescription || seo.defaultDescription,
      ...(seo.twitterHandle.trim() ? { creator: seo.twitterHandle.trim() } : {}),
    },
    verification: Object.keys(verification).length > 0 ? verification : undefined,
  };
}

export function buildPageMetadata(
  portfolio: PortfolioData,
  path: SeoPageKey,
): Metadata {
  const { seo } = portfolio;
  const siteUrl = normalizeSiteUrl(seo.siteUrl);
  const page = seo.pages.find((p) => p.path === path);

  const title = page?.title || seo.defaultTitle;
  const description = page?.description || seo.defaultDescription;
  const canonicalUrl = path === "/" ? siteUrl : `${siteUrl}${path}`;
  const isHome = path === "/";
  const allowIndex = seo.allowIndexing && !page?.noIndex;

  const keywords = page?.keywords
    ? page.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : seo.keywords;

  return {
    title: isHome ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical: path,
    },
    robots: allowIndex
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title: isHome ? title : `${title} | ${seo.siteName}`,
      description,
      url: canonicalUrl,
      siteName: seo.siteName,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: isHome ? title : `${title} | ${seo.siteName}`,
      description,
    },
  };
}

export function buildPortfolioStructuredData(portfolio: PortfolioData) {
  const { profile, contactDetails, educationDetails, serviceAreas, skillGroups, seo } =
    portfolio;
  const siteUrl = normalizeSiteUrl(seo.siteUrl);
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;
  const serviceId = `${siteUrl}/#service`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: profile.fullName,
        url: siteUrl,
        image: `${siteUrl}/images/bilal-charcoal.png`,
        jobTitle: profile.roleTitle,
        description: profile.bio,
        email: contactDetails.email,
        telephone: contactDetails.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lahore",
          addressRegion: "Punjab",
          addressCountry: "PK",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: educationDetails.institution,
        },
        sameAs: [contactDetails.linkedin].filter(Boolean),
        knowsAbout: [
          ...skillGroups.ecommerce.skills,
          ...skillGroups.qa.skills,
          ...skillGroups.ecommerce.tools,
          ...skillGroups.qa.tools,
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: seo.siteName || profile.fullName,
        description: seo.defaultDescription,
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfessionalService",
        "@id": serviceId,
        name: `${profile.fullName} — Amazon PPC, Noon & Software QA`,
        url: siteUrl,
        provider: { "@id": personId },
        areaServed: [
          { "@type": "Country", name: "United States" },
          { "@type": "Country", name: "United Kingdom" },
          { "@type": "Country", name: "United Arab Emirates" },
          { "@type": "Country", name: "Saudi Arabia" },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Marketplace & Quality Assurance Services",
          itemListElement: serviceAreas.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.title,
              description: service.description,
              category: service.category,
            },
          })),
        },
      },
    ],
  };
}

export function buildBreadcrumbStructuredData(
  portfolio: PortfolioData,
  items: Array<{ name: string; path: string }>,
) {
  const siteUrl = normalizeSiteUrl(portfolio.seo.siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`,
    })),
  };
}
