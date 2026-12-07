"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Code2,
  Compass,
  ExternalLink,
  Globe2,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingBag,
  TrendingUp,
  X,
} from "lucide-react";
import {
  achievements as defaultAchievements,
  contactDetails as defaultContactDetails,
  educationDetails as defaultEducationDetails,
  featuredWork as defaultFeaturedWork,
  practicePrinciples as defaultPracticePrinciples,
  serviceAreas as defaultServiceAreas,
  skillGroups as defaultSkillGroups,
  workingProcess as defaultWorkingProcess,
} from "@/data/portfolio";
import { createDefaultCmsContent } from "@/lib/cms-defaults";
import type {
  FeaturedProject,
  PortfolioData,
  ServiceAreaItem as ServiceItem,
} from "@/lib/portfolio-types";
import { AnimatedNumber, Reveal } from "@/components/ui/reveal";
import { BrandLogo } from "@/components/ui/brand-logos";
import { SculptedOrbitalSystem } from "@/components/ui/orbital-system";
import { getContextualWhatsAppUrl, WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { ContactForm } from "@/components/sections/contact-form";

const EASE = [0.22, 1, 0.36, 1] as const;

const heroStatIcons = [BriefcaseBusiness, BarChart3, Layers, Globe2] as const;
const marketplaceIcons = [ShoppingBag, PackageCheck, Code2] as const;

type AmazonTab = "all" | "growth" | "operations" | "compliance";

const categoryMap: Record<string, AmazonTab> = {
  "AMAZON ADVERTISING": "growth",
  DISCOVERY: "growth",
  CONVERSION: "growth",
  MARKETPLACE: "operations",
  "GO-TO-MARKET": "operations",
  OPERATIONS: "operations",
  ANALYTICS: "operations",
  "ACCOUNT OPERATIONS": "compliance",
  CATALOGUE: "compliance",
  "CUSTOMER EXPERIENCE": "compliance",
  COMPLIANCE: "compliance",
};

const qaSkillDescriptions: Record<string, string> = {
  "Functional testing": "Verify user journeys, edge cases, and business logic against specifications.",
  "Automation testing": "Maintain repeatable end-to-end browser verification suites in Cypress and Katalon.",
  "API testing": "Validate REST endpoints, response schemas, and status contracts with Postman and Swagger.",
  "Regression testing": "Protect existing product behavior across sprint releases and hotfixes.",
  "Cross-browser testing": "Confirm layout, forms, and interactive flows behave consistently across browsers.",
  "Bug reporting": "Document clear reproduction steps, environment context, and severity in Jira and ClickUp.",
};

const processIcons = [Search, Compass, Rocket, TrendingUp, ShieldCheck] as const;

export function HomePage({ data }: { data?: PortfolioData }) {
  const cms = data?.cms ?? createDefaultCmsContent();
  const heroStats = cms.hero.stats;
  const marketplaces = cms.marketplaces;
  const engagementAccordion = cms.engagementAccordion;
  const profileFullName = data?.profile?.fullName || "Abdul Rauf Bilal";
  const achievements = data?.achievements ?? [...defaultAchievements];
  const contactDetails = data?.contactDetails ?? {
    ...defaultContactDetails,
    whatsappNumber: WHATSAPP_NUMBER,
  };
  const educationDetails = data?.educationDetails ?? {
    ...defaultEducationDetails,
    focusAreas: [...defaultEducationDetails.focusAreas],
  };
  const featuredWork: FeaturedProject[] =
    data?.featuredWork ??
    defaultFeaturedWork.map((item) => ({
      ...item,
      highlights: [...item.highlights],
      tools: [...item.tools],
    }));
  const practicePrinciples = data?.practicePrinciples ?? [...defaultPracticePrinciples];
  const serviceAreas = data?.serviceAreas ?? [...defaultServiceAreas];
  const skillGroups = data?.skillGroups ?? {
    ecommerce: {
      label: defaultSkillGroups.ecommerce.label,
      tools: [...defaultSkillGroups.ecommerce.tools],
      skills: [...defaultSkillGroups.ecommerce.skills],
    },
    qa: {
      label: defaultSkillGroups.qa.label,
      tools: [...defaultSkillGroups.qa.tools],
      skills: [...defaultSkillGroups.qa.skills],
    },
  };
  const workingProcess = data?.workingProcess ?? [...defaultWorkingProcess];

  const amazonServices = serviceAreas.filter((s) => s.number !== "10");
  const amazonCategoryTabs = [
    { id: "all", label: `All Amazon Services (${amazonServices.length})` },
    { id: "growth", label: "Advertising & Growth" },
    { id: "operations", label: "Launch & Operations" },
    { id: "compliance", label: "Health & Compliance" },
  ] as const;

  const allTools = [
    ...skillGroups.ecommerce.tools.map((name) => ({ name, domain: "AMAZON / E-COM" })),
    ...skillGroups.qa.tools.map((name) => ({ name, domain: "QA / TECH" })),
  ].map((tool) => ({
    ...tool,
    code: tool.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  }));

  const [amazonTab, setAmazonTab] = useState<AmazonTab>("all");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<FeaturedProject | null>(null);
  const [openAccordion, setOpenAccordion] = useState<number>(0);

  const reduceMotion = useReducedMotion();

  const visibleAmazonServices =
    amazonTab === "all"
      ? amazonServices
      : amazonServices.filter((item) => categoryMap[item.category] === amazonTab);

  useEffect(() => {
    if (!selectedProject && !selectedService) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
        setSelectedService(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, selectedService]);

  return (
    <main className="min-h-screen">
      {/* 02. HERO SECTION (Static Portrait + Circulating Globe) */}
      <section className="hero-section" id="top">
        <div className="container hero-stage">
          <div className="hero-left">
            <motion.p
              className="hero-eyebrow"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {cms.hero.eyebrow}
            </motion.p>

            <h1 className="hero-headline hero-headline-specialist">
              <motion.span
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
              >
                {cms.hero.headlineLine1}
              </motion.span>
              <motion.span
                initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.16, ease: EASE }}
              >
                {cms.hero.headlineLine2}
              </motion.span>
              <motion.span
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
              >
                {cms.hero.headlineLine3}
              </motion.span>
            </h1>

            <motion.p
              className="hero-intro"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: EASE }}
            >
              {cms.hero.intro}
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.44, ease: EASE }}
            >
              <Link className="button button-primary" href="#expertise">
                {cms.hero.primaryCtaLabel} <ArrowUpRight size={14} />
              </Link>
              <a
                className="button button-outline"
                href={getContextualWhatsAppUrl("hero", undefined, contactDetails.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
              >
                {cms.hero.secondaryCtaLabel} <ArrowRight size={14} />
              </a>
            </motion.div>
          </div>

          <div className="hero-right">
            <div className="hero-visual-stage">
              {/* Soft ambient lighting behind portrait */}
              <div className="hero-3d-light" aria-hidden="true" />

              {/* Circulating Globe behind portrait */}
              <motion.div
                className="hero-orbit-system"
                aria-hidden="true"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
              >
                <SculptedOrbitalSystem reducedMotion={Boolean(reduceMotion)} />
              </motion.div>

              <motion.div
                className="hero-portrait-box"
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.14, ease: EASE }}
              >
                <Image
                  src={cms.media.heroPortraitUrl || "/images/bilal-charcoal.png"}
                  alt={`Portrait of ${profileFullName}`}
                  fill
                  sizes="(max-width: 860px) 95vw, 620px"
                  preload
                  unoptimized={cms.media.heroPortraitUrl?.startsWith("http")}
                  className="hero-portrait-img"
                />
                <div className="hero-portrait-fade" aria-hidden="true" />
              </motion.div>
            </div>

            {/* Expertise Badges (Amazon, Noon, SEO & Software QA) */}
            <div className="hero-floating-badges" aria-label="Core expertise highlights">
              {cms.hero.badges.map((badge, idx) => (
                <motion.div
                  key={`${badge.title}-${idx}`}
                  className={`hero-float-badge hero-float-badge-${idx + 1}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.34 + idx * 0.06, ease: EASE }}
                >
                  <span className="hero-float-icon">
                    <BrandLogo name={badge.brand} size={16} />
                  </span>
                  <div>
                    <strong>{badge.title}</strong>
                    <span>{badge.subtitle}</span>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              className="hero-availability"
              initial={reduceMotion ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.48, ease: EASE }}
            >
              <span>
                <i className="availability-dot" aria-hidden="true" /> {cms.hero.availabilityPrefix}
              </span>
              <strong>{cms.hero.availabilityTitle}</strong>
              <a
                href={getContextualWhatsAppUrl("general", undefined, contactDetails.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
              >
                PROJECTS <ArrowUpRight size={12} />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 03. PROFESSIONAL STATISTICS */}
      <section className="stats-band" aria-label="Verified professional statistics">
        <div className="container">
          <Reveal className="stats-panel">
            {heroStats.map((stat, idx) => {
              const Icon = heroStatIcons[idx % heroStatIcons.length];
              return (
                <div className="stat-col" key={stat.id}>
                  <Icon className="stat-icon" size={19} strokeWidth={1.6} aria-hidden="true" />
                  <AnimatedNumber
                    className="stat-value"
                    value={stat.num}
                    suffix={stat.suffix}
                    duration={1.05}
                  />
                  <span className="stat-label">{stat.label}</span>
                </div>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* 04. MARKETPLACE EXPERTISE */}
      <section className="band-secondary" id="expertise">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">04 / MARKETPLACE EXPERTISE</p>
              <h2 className="section-title">
                Dedicated mastery across <span>Amazon, Noon &amp; QA.</span>
              </h2>
            </div>
            <p className="section-subcopy">
              Supporting sellers across US, UK, UAE, and KSA marketplaces alongside software
              quality assurance engineering.
            </p>
          </Reveal>

          <div className="marketplace-grid">
            {marketplaces.map((item, idx) => {
              const Icon = marketplaceIcons[idx % marketplaceIcons.length];
              const logoName =
                item.title.includes("Amazon")
                  ? "Amazon"
                  : item.title.includes("Noon")
                    ? "Noon"
                    : null;
              return (
                <Reveal className="marketplace-card" key={item.title} delay={idx * 0.09}>
                  <div>
                    <div className="marketplace-top">
                      <span className="marketplace-icon">
                        {logoName ? (
                          <BrandLogo name={logoName} size={20} />
                        ) : (
                          <Icon size={18} aria-hidden="true" />
                        )}
                      </span>
                      <span className="marketplace-tag">{item.tag}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                  <div className="marketplace-pills">
                    {item.pills.map((pill) => (
                      <span key={pill}>{pill}</span>
                    ))}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 05. FEATURED SERVICES */}
      <section className="band-main" id="services">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">05 / FEATURED SERVICES</p>
              <h2 className="section-title">
                Core growth drivers <span>for marketplace sellers.</span>
              </h2>
            </div>
            <Link className="text-link" href="/services">
              All Services View <ArrowUpRight size={14} />
            </Link>
          </Reveal>

          <div className="featured-services-grid">
            {serviceAreas.slice(0, 3).map((service, idx) => (
              <Reveal className="featured-service-card" key={service.number} delay={idx * 0.09}>
                <div>
                  <div className="featured-service-meta">
                    <span>{service.number}</span>
                    <span>{service.category}</span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
                <button
                  type="button"
                  className="learn-more-btn"
                  onClick={() => setSelectedService(service)}
                >
                  Learn More <ArrowUpRight size={13} />
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 06. AMAZON SERVICES (ALL 12 Amazon & E-Commerce Services Organized by Category) */}
      <section className="band-secondary" id="amazon-services">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">06 / AMAZON SERVICES</p>
              <h2 className="section-title">
                Complete Amazon <span>seller central capabilities.</span>
              </h2>
            </div>
            <p className="section-subcopy">
              All Amazon advertising, catalog, launch, operations, and compliance services from
              Abdul Rauf Bilal&apos;s practice.
            </p>
          </Reveal>

          <div className="category-tabs" role="tablist" aria-label="Filter Amazon services by category">
            {amazonCategoryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={amazonTab === tab.id}
                className={`category-tab${amazonTab === tab.id ? " category-tab-active" : ""}`}
                onClick={() => setAmazonTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="amazon-services-grid">
            {visibleAmazonServices.map((service, idx) => (
              <Reveal
                className="amazon-service-item"
                key={service.number}
                delay={Math.min((idx % 3) * 0.08, 0.24)}
              >
                <div>
                  <div className="amazon-service-top">
                    <span className="amazon-service-icon">
                      <Layers size={15} aria-hidden="true" />
                    </span>
                    <span className="amazon-service-cat">
                      {service.number} · {service.category}
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
                <button
                  type="button"
                  className="learn-more-btn"
                  onClick={() => setSelectedService(service)}
                >
                  Learn More <ArrowUpRight size={13} />
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 07. NOON MARKETPLACE SERVICES */}
      <section className="band-main" id="noon-services">
        <div className="container">
          <Reveal className="noon-panel">
            <div>
              <p className="eyebrow" style={{ marginBottom: "10px" }}>
                {cms.noonSpotlight.eyebrow}
              </p>
              <h2 className="section-title" style={{ marginTop: 0, marginBottom: "14px" }}>
                {cms.noonSpotlight.title} <span>{cms.noonSpotlight.titleHighlight}</span>
              </h2>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "13.5px",
                  lineHeight: 1.75,
                  margin: "0 0 20px",
                }}
              >
                {cms.noonSpotlight.description}
              </p>
              <a
                className="button button-outline"
                href={getContextualWhatsAppUrl("noon", undefined, contactDetails.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
              >
                {cms.noonSpotlight.ctaLabel} <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="noon-highlights">
              {cms.noonSpotlight.highlights.map((row, idx) => {
                const RowIcon = idx === 1 ? Search : Globe2;
                return (
                  <div className="noon-highlight-row" key={`${row.title}-${idx}`}>
                    {idx === 0 ? (
                      <BrandLogo name="Noon" size={18} />
                    ) : (
                      <RowIcon size={17} aria-hidden="true" />
                    )}
                    <div>
                      <strong>{row.title}</strong>
                      <span>{row.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 08. QA SERVICES */}
      <section className="band-secondary" id="qa-services">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">08 / QA SERVICES</p>
              <h2 className="section-title">
                Software Quality Assurance <span>&amp; Technical Testing.</span>
              </h2>
            </div>
            <Link className="text-link" href="/skills">
              Full QA Toolkit <ArrowUpRight size={14} />
            </Link>
          </Reveal>

          <div className="qa-layout">
            <Reveal className="qa-role-card">
              <p className="eyebrow" style={{ marginBottom: "10px" }}>
                {cms.qaSpotlight.eyebrow}
              </p>
              <h3 style={{ margin: "0 0 6px", fontSize: "22px" }}>{cms.qaSpotlight.roleTitle}</h3>
              <p style={{ margin: "0 0 14px", color: "var(--accent-champagne)", fontSize: "12.5px" }}>
                {cms.qaSpotlight.roleMeta}
              </p>
              <p
                style={{
                  margin: "0 0 18px",
                  color: "var(--text-secondary)",
                  fontSize: "13.5px",
                  lineHeight: 1.7,
                }}
              >
                {cms.qaSpotlight.description}
              </p>
              <div
                className="marketplace-pills"
                style={{ borderTop: "1px solid var(--border)", paddingTop: "14px" }}
              >
                {skillGroups.qa.tools.map((tool) => (
                  <span key={tool}>
                    <BrandLogo name={tool} size={14} />
                    {tool}
                  </span>
                ))}
              </div>
            </Reveal>

            <div className="qa-skills-grid">
              {skillGroups.qa.skills.map((skill, idx) => (
                <Reveal className="qa-skill-card" key={skill} delay={(idx % 2) * 0.08}>
                  <Activity size={17} aria-hidden="true" />
                  <div>
                    <h3>{skill}</h3>
                    <p>{qaSkillDescriptions[skill] ?? "Structured software verification practice."}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 09. WHY WORK WITH ABDUL RAUF BILAL */}
      <section className="band-main" id="why-abdul-rauf-bilal">
        <div className="container why-split">
          <Reveal>
            <p className="eyebrow">09 / WHY WORK WITH ABDUL RAUF BILAL</p>
            <h2 className="section-title">
              Commercial focus paired <span>with detail-led rigor.</span>
            </h2>
            <div className="principles-list">
              {practicePrinciples.map((item) => (
                <div className="principle-row" key={item.number}>
                  <span>{item.number}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <div>
            <div className="achievements-mini-grid">
              {achievements.slice(1).map((item, idx) => (
                <Reveal
                  className="achievement-mini-card"
                  key={item.label}
                  delay={(idx % 2) * 0.08}
                >
                  <strong>{item.display}</strong>
                  <span>{item.label}</span>
                </Reveal>
              ))}
            </div>
            <p style={{ marginTop: "14px", color: "var(--text-muted)", fontSize: "11.5px" }}>
              Portfolio metrics reflect supplied results across specific accounts and conditions;
              outcomes vary by product, competition, and market context.
            </p>
          </div>
        </div>
      </section>

      {/* 10. FEATURED PROJECTS / CASE STUDIES */}
      <section className="band-secondary" id="portfolio">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">10 / FEATURED PROJECTS &amp; CASE STUDIES</p>
              <h2 className="section-title">
                Selected portfolio outcomes <span>in practice.</span>
              </h2>
            </div>
            <Link className="text-link" href="/achievements">
              Explore All Outcomes <ArrowRight size={14} />
            </Link>
          </Reveal>

          <div className="projects-grid">
            {featuredWork.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 0.1}>
                <button
                  type="button"
                  className="project-card"
                  style={{ width: "100%" }}
                  onClick={() => setSelectedProject(project)}
                  aria-label={`View project details for ${project.title}`}
                >
                  <div className="project-visual" aria-hidden="true">
                    <div className="project-graphic-box">
                      <div className="project-graphic-top">
                        <span>CASE {project.number}</span>
                        <span>{project.metricLabel}</span>
                      </div>
                      <div className="project-graphic-metric">{project.metricValue}</div>
                    </div>
                    <div className="project-scrim" />
                  </div>

                  <div className="project-overlay">
                    <div>
                      <h3>{project.title}</h3>
                      <span className="project-cat">{project.category}</span>
                    </div>
                    <span className="circle-arrow-btn" aria-hidden="true">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 11. WORK PROCESS */}
      <section className="band-main" id="process">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">11 / WORK PROCESS</p>
              <h2 className="section-title">
                Five structured steps <span>from audit to delivery.</span>
              </h2>
            </div>
          </Reveal>

          <div className="process-panel">
            <div className="process-grid">
              {workingProcess.map((step, idx) => {
                const Icon = processIcons[idx % processIcons.length];
                return (
                  <Reveal className="process-col" key={step.number} delay={idx * 0.09}>
                    <div className="process-head">
                      <span>{step.number}.</span>
                      <strong>{step.title}</strong>
                    </div>
                    <div className="process-desc-row">
                      <p>{step.text}</p>
                      <ArrowRight className="process-arrow" size={14} aria-hidden="true" />
                    </div>
                    <Icon className="process-icon" size={20} strokeWidth={1.5} aria-hidden="true" />
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 12. TOOLS & PLATFORMS */}
      <section className="band-secondary" id="tools">
        <div className="container">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">12 / TOOLS &amp; PLATFORMS</p>
              <h2 className="section-title">
                Operational toolkit <span>across commerce &amp; QA.</span>
              </h2>
            </div>
            <Link className="text-link" href="/skills">
              View Skills &amp; Tools <ArrowUpRight size={14} />
            </Link>
          </Reveal>

          <Reveal className="tools-panel">
            <div className="tools-grid">
              {allTools.map((tool) => (
                <div className="tool-card" key={tool.name}>
                  <span className="tool-badge" aria-hidden="true">
                    <BrandLogo name={tool.name} size={20} />
                  </span>
                  <div>
                    <strong>{tool.name}</strong>
                    <span>{tool.domain}</span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 13 & 14. ABOUT ABDUL RAUF BILAL + 90-DAY ENGAGEMENT SCOPE ACCORDION */}
      <section className="band-main" id="about">
        <div className="container about-split">
          <Reveal className="about-photo-card">
            <Image
              src={cms.media.aboutPortraitUrl || "/images/bilal-charcoal.png"}
              alt={profileFullName}
              fill
              unoptimized={cms.media.aboutPortraitUrl?.startsWith("http")}
              sizes="(max-width: 820px) 92vw, 420px"
            />
            <div className="about-photo-caption">
              <strong>{profileFullName}</strong>
              <span>
                {educationDetails.degree} · CGPA {educationDetails.cgpa}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="eyebrow">13 &amp; 14 / ABOUT ABDUL RAUF BILAL</p>
            <h2 className="section-title">
              Commercial expertise <span>grounded in software engineering.</span>
            </h2>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "13.5px",
                lineHeight: 1.75,
                margin: "14px 0 0",
              }}
            >
              {cms.aboutContent.homeSummary}
            </p>

            <div className="accordion-list">
              {engagementAccordion.map((item, index) => {
                const isOpen = openAccordion === index;
                return (
                  <div className="accordion-item" key={item.code}>
                    <button
                      type="button"
                      className="accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordion(isOpen ? -1 : index)}
                    >
                      <div>
                        <span>{item.code}</span>
                        {item.title}
                      </div>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.25s ease",
                        }}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          className="accordion-body"
                          initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: EASE }}
                        >
                          {item.body}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: "18px", marginTop: "20px", flexWrap: "wrap" }}>
              <Link className="text-link" href="/about">
                Full About Page <ArrowUpRight size={14} />
              </Link>
              <Link className="text-link" href="/experience">
                Experience Timeline <ArrowUpRight size={14} />
              </Link>
              <Link className="text-link" href="/resume">
                Printable Resume <ArrowUpRight size={14} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 15. CONTACT / FINAL CTA */}
      <section className="band-secondary" id="contact">
        <div className="container">
          <Reveal className="final-cta-panel">
            <div className="final-cta-headline">
              <h2>{cms.finalCta.headline}</h2>
            </div>

            <div className="final-cta-center">
              <p>{cms.finalCta.description}</p>
              <a
                className="button button-primary"
                href={getContextualWhatsAppUrl("consultation", undefined, contactDetails.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={14} /> {cms.finalCta.ctaLabel} <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="final-cta-right">
              <div className="final-contact-row">
                <Mail size={15} aria-hidden="true" />
                <a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a>
              </div>
              <div className="final-contact-row">
                <Phone size={15} aria-hidden="true" />
                <a href={`tel:${contactDetails.phoneHref}`}>{contactDetails.phone}</a>
              </div>
              <div className="final-contact-row">
                <MapPin size={15} aria-hidden="true" />
                <span>{contactDetails.location}</span>
              </div>
              <div className="final-contact-row">
                <ExternalLink size={15} aria-hidden="true" />
                <a href={contactDetails.linkedin} target="_blank" rel="noreferrer">
                  {contactDetails.linkedinLabel}
                </a>
              </div>
            </div>
          </Reveal>

          <div className="contact-form-split" id="inquiry-form">
            <Reveal className="contact-aside-card">
              <p className="eyebrow" style={{ marginBottom: "10px" }}>
                DIRECT CONTACT
              </p>
              <h3 style={{ margin: "0 0 10px", fontSize: "22px" }}>
                {cms.finalCta.contactTitle}
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "13px", margin: "0 0 18px" }}>
                {cms.finalCta.contactSubtitle}
              </p>

              <div className="contact-detail-list">
                <a className="contact-detail" href={`mailto:${contactDetails.email}`}>
                  <span className="contact-detail-icon">
                    <Mail size={15} />
                  </span>
                  <span>
                    <small>EMAIL</small>
                    <strong>{contactDetails.email}</strong>
                  </span>
                  <ArrowUpRight size={14} />
                </a>
                <a
                  className="contact-detail"
                  href={getContextualWhatsAppUrl("general", undefined, contactDetails.whatsappNumber)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-detail-icon">
                    <Phone size={15} />
                  </span>
                  <span>
                    <small>WHATSAPP / PHONE</small>
                    <strong>{contactDetails.phone}</strong>
                  </span>
                  <ArrowUpRight size={14} />
                </a>
                <a
                  className="contact-detail"
                  href={contactDetails.linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-detail-icon">
                    <ExternalLink size={15} />
                  </span>
                  <span>
                    <small>LINKEDIN</small>
                    <strong>{contactDetails.linkedinLabel}</strong>
                  </span>
                  <ArrowUpRight size={14} />
                </a>
              </div>

              <div className="contact-availability">
                <span className="availability-dot" aria-hidden="true" />
                <div>
                  <strong style={{ display: "block", fontSize: "12.5px" }}>
                    On-site · Hybrid · Remote
                  </strong>
                  <span style={{ color: "var(--text-secondary)", fontSize: "12px" }}>
                    {contactDetails.location}
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal className="contact-form-card" delay={0.1}>
              <p className="eyebrow" style={{ marginBottom: "8px" }}>
                PROJECT INQUIRY FORM
              </p>
              <h3 style={{ margin: "0 0 16px", fontSize: "20px" }}>Tell me about your project.</h3>
              <ContactForm whatsappNumber={contactDetails.whatsappNumber} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Learn More Modal for Amazon / Featured Services */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            className="project-modal-backdrop"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              className="project-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-modal-title"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 10 }}
              transition={{ duration: 0.25, ease: EASE }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="project-modal-top">
                <div>
                  <span className="project-cat" style={{ color: "var(--accent-champagne)" }}>
                    {selectedService.number} · {selectedService.category}
                  </span>
                  <h3 id="service-modal-title">{selectedService.title}</h3>
                </div>
                <button
                  type="button"
                  className="project-modal-close"
                  aria-label="Close service details"
                  onClick={() => setSelectedService(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <p className="project-modal-summary">{selectedService.description}</p>
              <p style={{ color: "var(--text-secondary)", fontSize: "13px", margin: "0 0 18px" }}>
                Supported across active seller accounts in US, UK, UAE, and KSA marketplaces using
                Helium 10, Jungle Scout, Seller Central, and Brand Analytics.
              </p>
              <a
                className="button button-primary"
                href={getContextualWhatsAppUrl("amazon", selectedService.title, contactDetails.whatsappNumber)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setSelectedService(null)}
              >
                Inquire About This Service <ArrowUpRight size={14} />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Featured Project Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="project-modal-backdrop"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
          >
            <motion.div
              className="project-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 10 }}
              transition={{ duration: 0.25, ease: EASE }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="project-modal-top">
                <div>
                  <span className="project-cat" style={{ color: "var(--accent-champagne)" }}>
                    {selectedProject.category}
                  </span>
                  <h3 id="project-modal-title">{selectedProject.title}</h3>
                </div>
                <button
                  type="button"
                  className="project-modal-close"
                  aria-label="Close project details"
                  onClick={() => setSelectedProject(null)}
                >
                  <X size={16} />
                </button>
              </div>
              <p className="project-modal-summary">{selectedProject.summary}</p>
              <ul className="project-modal-list">
                {selectedProject.highlights.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="project-modal-tools">
                {selectedProject.tools.map((tool) => (
                  <span key={tool}>
                    <BrandLogo name={tool} size={14} />
                    {tool}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
