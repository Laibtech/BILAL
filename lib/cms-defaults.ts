import type { CmsContent } from "@/lib/portfolio-types";

export function createDefaultCmsContent(): CmsContent {
  return {
    brand: {
      wordmark: "ABDUL RAUF BILAL",
      logoUrl: "/images/ar-bilal-logo.png",
      footerCopyright: "Abdul Rauf Bilal. All rights reserved.",
    },
    media: {
      heroPortraitUrl: "/images/bilal-charcoal.png",
      aboutPortraitUrl: "/images/bilal-charcoal.png",
    },
    hero: {
      eyebrow: "ABDUL RAUF BILAL · AMAZON & E-COMMERCE SPECIALIST",
      headlineLine1: "AMAZON &",
      headlineLine2: "E-COMMERCE",
      headlineLine3: "SPECIALIST",
      intro:
        "I'm Abdul Rauf Bilal — helping brands grow on Amazon, Noon & global marketplaces through strategic PPC, e-commerce management, quality assurance, and data-driven growth.",
      primaryCtaLabel: "EXPLORE MY EXPERTISE",
      secondaryCtaLabel: "LET'S WORK TOGETHER",
      availabilityPrefix: "AVAILABLE FOR",
      availabilityTitle: "FREELANCE",
      badges: [
        { title: "Amazon PPC", subtitle: "50% TACoS Reduction", brand: "Amazon" },
        { title: "Noon Marketplace", subtitle: "UAE & KSA Accounts", brand: "Noon" },
        { title: "SEO & Listing", subtitle: "+40% Organic Rank", brand: "Helium 10" },
        { title: "Software QA", subtitle: "API · Cypress · Jira", brand: "Cypress" },
      ],
      stats: [
        { id: "exp", num: 4, suffix: "+", label: "YEARS EXPERIENCE" },
        { id: "tacos", num: 50, suffix: "%", label: "TACOS REDUCTION" },
        { id: "services", num: 13, suffix: "", label: "MARKETPLACE SERVICES" },
        { id: "markets", num: 4, suffix: "", label: "MARKETS SERVED" },
      ],
    },
    marketplaces: [
      {
        tag: "US · UK · UAE · KSA",
        title: "Amazon Marketplace",
        description:
          "End-to-end support across Sponsored Products PPC, keyword discovery, listing optimisation, product launches, FBA/FBM operations, and account health.",
        pills: ["PPC Management", "SEO & Launch", "FBA & FBM", "Account Health"],
      },
      {
        tag: "UAE · KSA",
        title: "Noon Marketplace",
        description:
          "Dedicated Noon seller account support covering catalog management, marketplace compliance, listing quality, and regional growth operations.",
        pills: ["Noon Account Ops", "Catalog Hygiene", "Reporting", "Compliance"],
      },
      {
        tag: "WWMC LTD · SOFTWARE QA",
        title: "Software Quality Assurance",
        description:
          "Structured functional, automation, API, regression, and cross-browser verification to ensure dependable web and product releases.",
        pills: ["Functional QA", "API Testing", "Cypress & Katalon", "Bug Triage"],
      },
    ],
    noonSpotlight: {
      eyebrow: "07 / NOON MARKETPLACE SERVICES",
      title: "Noon Account Management",
      titleHighlight: "for UAE & KSA sellers.",
      description:
        "Marketplace account support for sellers operating on Noon—combining catalog cleanliness, listing readiness, customer support coordination, and regional performance reporting across GCC storefronts.",
      ctaLabel: "Discuss Noon Support",
      highlights: [
        {
          title: "Noon Account Management",
          description: "Marketplace account support for sellers operating on Noon.",
        },
        {
          title: "Catalog & Listing Readiness",
          description: "Product clarity, keyword relevance, and troubleshooting suppressed items.",
        },
        {
          title: "GCC Regional Operations",
          description: "Hands-on operational support tailored to UAE and Saudi Arabia sellers.",
        },
      ],
    },
    qaSpotlight: {
      eyebrow: "CURRENT ENGINEERING ROLE",
      roleTitle: "SQA Engineer — WWMC LTD",
      roleMeta: "July 2025 – Present · Software Quality Assurance",
      description:
        "QA focus across functional, automation, API, regression, and cross-browser testing, backed by clear bug reporting and MySQL/Swagger verification.",
    },
    aboutContent: {
      homeSummary:
        "Graduated with a BS Software Engineering from The University of Lahore (January 2026). Supporting marketplace sellers in the US, UK, UAE, and KSA alongside software QA engineering at WWMC LTD.",
      pageEyebrow: "ABOUT ABDUL RAUF BILAL",
      pageTitle: "Commercial focus.",
      pageTitleHighlight: "Engineering mindset.",
      bioLede:
        "I’m Abdul Rauf Bilal, an Amazon PPC Specialist and Software Quality Assurance Engineer based in Lahore, Pakistan.",
      bioParagraph1:
        "My work brings together two complementary disciplines: helping sellers grow their presence across Amazon marketplaces, and helping digital products work reliably through structured quality assurance. I support sellers in the US, UK, UAE and KSA, with a focus on practical execution, clear reporting and attention to detail.",
      bioParagraph2:
        "I completed a BS Software Engineering at The University of Lahore in January 2026. That technical foundation informs how I approach testing, analysis and problem-solving across both software and e-commerce work.",
      expertiseTags: [
        "Amazon PPC",
        "E-commerce operations",
        "Keyword research & SEO",
        "Listing optimisation",
        "Software QA",
        "API testing",
        "Automation testing",
        "Functional testing",
      ],
      markets: ["United States", "United Kingdom", "United Arab Emirates", "Saudi Arabia"],
    },
    engagementAccordion: [
      {
        code: "DAYS 01–30",
        title: "Understand, audit & prepare baseline",
        body: "Review account and catalogue context, align on product and marketplace goals (US, UK, UAE, KSA), or map software test scope and set an initial measurement baseline.",
      },
      {
        code: "DAYS 31–60",
        title: "Optimise, execute & gather signals",
        body: "Refine keyword and PPC campaign structure, improve listing relevance and CTR, or execute functional, API, and automated regression suites while reviewing emerging signals.",
      },
      {
        code: "DAYS 61–90",
        title: "Refine priorities & plan next quarter",
        body: "Revisit priorities with verified performance data, document what is working and what needs attention, and prepare a focused follow-on plan.",
      },
      {
        code: "EXPERIENCE",
        title: "Active professional roles & availability",
        body: "Currently SQA Engineer at WWMC LTD (July 2025 – Present) and Amazon VA / PPC Specialist (March 2022 – Present). Available for on-site, hybrid, and remote collaborations from Lahore, Pakistan.",
      },
    ],
    finalCta: {
      headline: "LET'S GROW YOUR BUSINESS TOGETHER.",
      description:
        "Available for freelance Amazon & Noon marketplace management, PPC optimization, and software QA engineering projects.",
      ctaLabel: "Chat on WhatsApp",
      contactTitle: "Start a conversation.",
      contactSubtitle:
        "Share your Amazon, Noon, or Software QA goals with Abdul Rauf Bilal and receive a prompt response.",
    },
  };
}
