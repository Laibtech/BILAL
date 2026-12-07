export const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Experience", href: "/experience" },
  { label: "Skills & Tools", href: "/skills" },
  { label: "Achievements", href: "/achievements" },
  { label: "Contact", href: "/contact" },
] as const;

export const homeNavLinks = [
  { label: "Services", href: "/#services" },
  { label: "Expertise", href: "/#expertise" },
  { label: "Portfolio", href: "/#portfolio" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
] as const;

export const contactDetails = {
  email: "arbilal1999@gmail.com",
  phone: "+92 327 0022868",
  phoneHref: "+923270022868",
  linkedin: "https://www.linkedin.com/in/sqa-abdulraufbilal",
  linkedinLabel: "linkedin.com/in/sqa-abdulraufbilal",
  location: "Lahore, Punjab, Pakistan",
};

export const achievements = [
  { display: "50%", label: "TACoS reduction", value: 50, suffix: "%" },
  { display: "5+", label: "Profitable ASINs", value: 5, suffix: "+" },
  { display: "20+", label: "Daily orders", value: 20, suffix: "+" },
  { display: "40%", label: "Organic ranking improvement", value: 40, suffix: "%" },
  { display: "20%", label: "CTR improvement", value: 20, suffix: "%" },
  { display: "4–6", label: "Weeks to Page 1 rankings", value: null, suffix: "" },
  { display: "AED 3,000–15,000+", label: "Advertising budgets managed", value: null, suffix: "" },
] as const;

export const heroStats = [
  {
    id: "experience",
    value: "4+ YRS",
    label: "Experience",
    detail: "Active since March 2022 · E-Commerce & QA",
  },
  {
    id: "metrics",
    value: "50%",
    label: "Verified Performance Metrics",
    detail: "TACoS reduced 22% → 11% · 5+ Profitable ASINs",
  },
  {
    id: "expertise",
    value: "13+",
    label: "Professional Expertise",
    detail: "Amazon PPC, SEO, FBA/FBM & Software QA",
  },
  {
    id: "markets",
    value: "4",
    label: "Markets Served",
    detail: "US · UK · UAE · KSA",
  },
] as const;

export const featuredWork = [
  {
    id: "amazon-ppc-tacos",
    number: "01",
    category: "AMAZON ADVERTISING",
    title: "Amazon PPC & TACoS Turnaround",
    summary:
      "Restructured keyword targeting, negative match hygiene, and bid governance across AED 3,000–15,000+ monthly ad budgets.",
    metricLabel: "TACoS REDUCTION",
    metricValue: "22% → 11% (-50%)",
    highlights: [
      "50% reported reduction in Total Advertising Cost of Sales (TACoS)",
      "5+ profitable ASINs maintained with controlled spend efficiency",
      "Managed monthly advertising budgets from AED 3,000 to 15,000+",
    ],
    tools: ["Seller Central", "Helium 10", "Brand Analytics", "Google Sheets"],
    previewType: "tacos" as const,
  },
  {
    id: "organic-ranking-seo",
    number: "02",
    category: "MARKETPLACE GROWTH",
    title: "Organic Visibility & Page 1 Launch",
    summary:
      "Combined shopper-intent keyword research with listing optimisation to move priority products onto Page 1 in 4–6 weeks.",
    metricLabel: "ORGANIC RANKING LIFT",
    metricValue: "+40% Rank · +20% CTR",
    highlights: [
      "40% organic ranking improvement across target commercial keywords",
      "20% click-through rate (CTR) improvement via listing optimisation",
      "4–6 weeks to Page 1 rankings supporting 20+ daily orders",
    ],
    tools: ["Helium 10", "Jungle Scout", "Canva", "Seller Central"],
    previewType: "ranking" as const,
  },
  {
    id: "software-qa-wwmc",
    number: "03",
    category: "SOFTWARE QUALITY ASSURANCE",
    title: "Full-Cycle QA & API Verification",
    summary:
      "Structured functional, API, regression, and cross-browser testing practice at WWMC LTD to ship dependable releases.",
    metricLabel: "QA COVERAGE",
    metricValue: "Functional · API · E2E",
    highlights: [
      "Functional, regression, and cross-browser verification workflows",
      "API endpoint validation with Postman, Swagger, and MySQL checks",
      "Automation and load workflows with Cypress, Katalon, and JMeter",
    ],
    tools: ["Cypress", "Postman", "JMeter", "Jira", "MySQL"],
    previewType: "qa" as const,
  },
] as const;

export const coreCapabilities = [
  {
    column: "AMAZON GROWTH & MARKETPLACE",
    eyebrow: "01 / COMMERCIAL GROWTH",
    items: [
      {
        title: "PPC Campaign Architecture",
        description:
          "Structured Sponsored Products & keyword campaigns built for spend efficiency and lower TACoS.",
      },
      {
        title: "Keyword Research & Listing SEO",
        description:
          "Data-backed keyword discovery and conversion-focused listing refinement to lift CTR and organic rank.",
      },
      {
        title: "Product Research & Launch",
        description:
          "Market evaluation, catalog readiness, and coordinated go-to-market execution across US, UK, UAE & KSA.",
      },
      {
        title: "FBA / FBM & Account Health",
        description:
          "Day-to-day Seller Central & Noon operations, suppressed listing resolution, and policy compliance.",
      },
    ],
  },
  {
    column: "SOFTWARE QUALITY ASSURANCE",
    eyebrow: "02 / ENGINEERING QUALITY",
    items: [
      {
        title: "Functional & Regression Testing",
        description:
          "Systematic test case design and release verification to catch regressions before production.",
      },
      {
        title: "API & Database Validation",
        description:
          "Endpoint contract testing with Postman & Swagger paired with MySQL data integrity verification.",
      },
      {
        title: "Test Automation & Performance",
        description:
          "Automated browser flows with Cypress & Katalon alongside load validation using JMeter.",
      },
      {
        title: "Defect Triage & Reporting",
        description:
          "Reproducible bug reports, clear severity tracking, and sprint alignment across Jira, ClickUp & Trello.",
      },
    ],
  },
] as const;

export const educationDetails = {
  degree: "BS Software Engineering",
  institution: "The University of Lahore",
  graduated: "January 2026",
  cgpa: "3.1",
  location: "Lahore, Pakistan",
  summary:
    "Grounded in software engineering fundamentals, structured testing methodology, database systems, and analytical problem-solving across digital products and marketplace operations.",
  focusAreas: [
    {
      label: "SPECIALIZATION 01",
      title: "Amazon PPC & Marketplace Growth",
      meta: "2022 – Present · US, UK, UAE & KSA",
    },
    {
      label: "SPECIALIZATION 02",
      title: "Software Quality Assurance Engineering",
      meta: "WWMC LTD · Functional, API & Automation QA",
    },
  ],
} as const;

export const serviceAreas = [
  {
    number: "01",
    title: "PPC Campaign Management",
    description: "Campaign setup, structure, optimization and ongoing performance monitoring.",
    category: "AMAZON ADVERTISING",
  },
  {
    number: "02",
    title: "Keyword Research & SEO",
    description: "Relevant keyword discovery to support product visibility and listing relevance.",
    category: "DISCOVERY",
  },
  {
    number: "03",
    title: "Listing Optimisation",
    description: "Improve product page clarity and structure around shopper intent.",
    category: "CONVERSION",
  },
  {
    number: "04",
    title: "Product Research",
    description: "Research-led product and market evaluation to inform business decisions.",
    category: "MARKETPLACE",
  },
  {
    number: "05",
    title: "Product Launch",
    description: "Coordinate listing readiness, keyword planning and advertising foundations.",
    category: "GO-TO-MARKET",
  },
  {
    number: "06",
    title: "FBA & FBM Management",
    description: "Support for Fulfilment by Amazon and Fulfilment by Merchant operations.",
    category: "OPERATIONS",
  },
  {
    number: "07",
    title: "Account Health",
    description: "Monitor account status and help identify issues that need attention.",
    category: "ACCOUNT OPERATIONS",
  },
  {
    number: "08",
    title: "Reporting",
    description: "Structured performance reporting with clear context for next steps.",
    category: "ANALYTICS",
  },
  {
    number: "09",
    title: "A-to-Z Account Management",
    description: "Coordinated support across key Amazon seller account activities.",
    category: "ACCOUNT OPERATIONS",
  },
  {
    number: "10",
    title: "Noon Account Management",
    description: "Marketplace account support for sellers operating on Noon.",
    category: "MARKETPLACE",
  },
  {
    number: "11",
    title: "Suppressed Listing Troubleshooting",
    description: "Investigate suppressed listings and work through the relevant resolution steps.",
    category: "CATALOGUE",
  },
  {
    number: "12",
    title: "Customer Support",
    description: "Considered customer communication and support for marketplace operations.",
    category: "CUSTOMER EXPERIENCE",
  },
  {
    number: "13",
    title: "Policy Compliance",
    description: "Review marketplace requirements and support policy-aware account practices.",
    category: "COMPLIANCE",
  },
] as const;

export const experience = [
  {
    id: "01",
    role: "SQA Engineer",
    company: "WWMC LTD",
    dates: "July 2025 – Present",
    type: "SOFTWARE QUALITY ASSURANCE",
    description:
      "QA focus across functional, automation, API, regression and cross-browser testing, with clear bug reporting.",
  },
  {
    id: "02",
    role: "Amazon VA / E-commerce Freelancer",
    company: "Freelance",
    dates: "March 2022 – Present",
    type: "E-COMMERCE",
    description:
      "E-commerce support across product research, listing optimisation, FBA / FBM operations and seller account health.",
  },
  {
    id: "03",
    role: "Amazon PPC Specialist",
    company: "Freelance",
    dates: "2022 – Present",
    type: "AMAZON ADVERTISING",
    description:
      "PPC campaign management, keyword research, listing visibility and performance reporting across international seller accounts.",
  },
] as const;

export const skillGroups = {
  ecommerce: {
    label: "AMAZON & E-COMMERCE",
    tools: [
      "Helium 10",
      "Jungle Scout",
      "Seller Central",
      "Brand Analytics",
      "Google Sheets",
      "Canva",
    ],
    skills: [
      "PPC campaign management",
      "Keyword research & SEO",
      "Listing optimisation",
      "Product research",
      "Product launch",
      "FBA & FBM",
      "Account health",
      "Reporting & analytics",
      "Noon account management",
      "Policy compliance",
    ],
  },
  qa: {
    label: "QA & TECHNICAL",
    tools: [
      "Jira",
      "Postman",
      "Cypress",
      "JMeter",
      "Katalon",
      "Swagger",
      "MySQL",
      "Trello",
      "ClickUp",
    ],
    skills: [
      "Functional testing",
      "Automation testing",
      "API testing",
      "Regression testing",
      "Cross-browser testing",
      "Bug reporting",
    ],
  },
} as const;

export const workingProcess = [
  {
    number: "01",
    title: "Discover",
    text: "Audit the seller account, product catalogue, or application workflows and capture baseline data.",
  },
  {
    number: "02",
    title: "Strategize",
    text: "Clarify commercial priorities, target TACoS or ranking goals, QA coverage scope, and acceptance criteria.",
  },
  {
    number: "03",
    title: "Execute",
    text: "Launch campaigns, refine listing SEO, or run manual, API, and Cypress/Katalon test suites.",
  },
  {
    number: "04",
    title: "Optimize",
    text: "Trim wasted ad spend, adjust keyword bids, and resolve regressions based on emerging signals.",
  },
  {
    number: "05",
    title: "Deliver",
    text: "Share transparent reporting, verified outcomes, and clear next-step recommendations for sustained growth.",
  },
] as const;

export const onboardingSteps = [
  {
    number: "01",
    title: "Share the context",
    text: "Tell me about your business, product, team and the challenge you want to solve.",
  },
  {
    number: "02",
    title: "Set a clear direction",
    text: "Agree on priorities, scope and what useful progress looks like.",
  },
  {
    number: "03",
    title: "Do the focused work",
    text: "Move through the plan with thoughtful updates and attention to detail.",
  },
  {
    number: "04",
    title: "Review and refine",
    text: "Look at the outcome together and decide on the right next step.",
  },
] as const;

export const practicePrinciples = [
  {
    number: "01",
    title: "Business-minded execution",
    detail:
      "Every campaign adjustment and QA cycle stays anchored to commercial outcomes—profitability, order velocity, and reliable software releases.",
  },
  {
    number: "02",
    title: "Detail-led verification",
    detail:
      "Whether auditing search-term waste or tracing API edge cases in Postman and MySQL, decisions are backed by reproducible evidence.",
  },
  {
    number: "03",
    title: "Straightforward communication",
    detail:
      "Clear scope, honest progress reporting, and realistic expectations without inflated claims across US, UK, UAE, and KSA collaborations.",
  },
] as const;
