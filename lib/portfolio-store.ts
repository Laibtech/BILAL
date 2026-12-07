import crypto from "node:crypto";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import {
  achievements as defaultAchievements,
  contactDetails as defaultContactDetails,
  educationDetails as defaultEducationDetails,
  experience as defaultExperience,
  featuredWork as defaultFeaturedWork,
  practicePrinciples as defaultPracticePrinciples,
  serviceAreas as defaultServiceAreas,
  skillGroups as defaultSkillGroups,
  workingProcess as defaultWorkingProcess,
} from "@/data/portfolio";
import { ensureDbSchema, getDbConfig, getDbPool } from "@/lib/db";
import { createDefaultCmsContent } from "@/lib/cms-defaults";
import type {
  ActivityLogEntry,
  AnalyticsSummary,
  CmsContent,
  EducationFocusArea,
  FeaturedPreviewType,
  InquiryRecord,
  InquiryStatus,
  PageSeoOverride,
  PortfolioData,
  PracticePrinciple,
  SeoSettings,
  WorkingProcessStep,
} from "@/lib/portfolio-types";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

const SEED_VERSION = 3;

interface MemoryStore {
  portfolio?: PortfolioData;
  inquiries?: InquiryRecord[];
  activity?: ActivityLogEntry[];
  dbSeedPromise?: Promise<void>;
  dbSeedVersion?: number;
}

const globalForStore = globalThis as typeof globalThis & {
  __arbPortfolioMemoryStore?: MemoryStore;
};

function getMemoryStore(): MemoryStore {
  if (!globalForStore.__arbPortfolioMemoryStore) {
    globalForStore.__arbPortfolioMemoryStore = {};
  }
  return globalForStore.__arbPortfolioMemoryStore;
}

function parseJsonColumn<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return new Date().toISOString();
}

export function createDefaultSeoSettings(): SeoSettings {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://abdulraufbilal.com";
  return {
    siteUrl,
    siteName: "Abdul Rauf Bilal",
    defaultTitle: "Abdul Rauf Bilal | Amazon PPC, Noon & Software QA Expert",
    titleTemplate: "%s | Abdul Rauf Bilal",
    defaultDescription:
      "Abdul Rauf Bilal — Amazon PPC Specialist, Noon Marketplace Consultant, and Software QA Engineer in Lahore, Pakistan serving US, UK, UAE & KSA brands.",
    keywords: [
      "Abdul Rauf Bilal",
      "Amazon PPC Specialist",
      "Amazon VA Pakistan",
      "Noon Marketplace Expert",
      "Software QA Engineer",
      "TACoS Optimization",
      "Amazon Listing SEO",
      "FBA FBM Account Management",
      "Cypress API Testing",
      "Lahore E-commerce Consultant",
    ],
    ogTitle: "Abdul Rauf Bilal | Amazon PPC, Noon & Software QA Expert",
    ogDescription:
      "50% TACoS reduction, +40% organic ranking lift across US, UK, UAE & KSA marketplaces, and full-cycle Software QA engineering.",
    twitterHandle: "",
    googleSiteVerification: "",
    bingSiteVerification: "",
    allowIndexing: true,
    pages: [
      {
        path: "/",
        label: "Home",
        title: "Abdul Rauf Bilal | Amazon PPC, Noon & Software QA Expert",
        description:
          "Amazon PPC Specialist, Noon Marketplace Consultant, and Software QA Engineer delivering profitable ad efficiency and dependable software releases.",
        keywords: "Amazon PPC Specialist, Noon Marketplace, Software QA Engineer, Abdul Rauf Bilal",
        noIndex: false,
      },
      {
        path: "/about",
        label: "About",
        title: "About",
        description:
          "Meet Abdul Rauf Bilal — BS Software Engineering graduate, Amazon PPC Specialist, and SQA Engineer serving US, UK, UAE & KSA markets.",
        keywords: "About Abdul Rauf Bilal, University of Lahore Software Engineering, Amazon Expert",
        noIndex: false,
      },
      {
        path: "/services",
        label: "Services",
        title: "Services",
        description:
          "13+ Amazon PPC, Keyword Research, Listing SEO, Product Launch, FBA/FBM, Noon Account Management, and Software QA services.",
        keywords: "Amazon PPC Management, Listing Optimization, Noon Account Management, QA Services",
        noIndex: false,
      },
      {
        path: "/experience",
        label: "Experience",
        title: "Experience",
        description:
          "Professional experience across Software Quality Assurance at WWMC LTD and Amazon PPC / E-commerce consulting since 2022.",
        keywords: "WWMC LTD SQA Engineer, Amazon VA Freelancer, PPC Specialist Experience",
        noIndex: false,
      },
      {
        path: "/skills",
        label: "Skills & Tools",
        title: "Skills & Tools",
        description:
          "Toolkit spanning Helium 10, Jungle Scout, Seller Central, Brand Analytics, Cypress, Postman, JMeter, Katalon, and MySQL.",
        keywords: "Helium 10, Seller Central, Cypress, Postman, JMeter, MySQL QA Tools",
        noIndex: false,
      },
      {
        path: "/achievements",
        label: "Achievements",
        title: "Achievements",
        description:
          "Verified portfolio outcomes: 50% TACoS reduction, +40% organic ranking lift, +20% CTR improvement, and 20+ daily orders.",
        keywords: "Amazon TACoS Reduction, Organic Ranking Lift, Amazon Case Studies",
        noIndex: false,
      },
      {
        path: "/contact",
        label: "Contact",
        title: "Contact",
        description:
          "Contact Abdul Rauf Bilal for Amazon PPC, Noon marketplace growth, or Software QA projects via email, phone, or WhatsApp.",
        keywords: "Hire Amazon PPC Specialist, Contact Software QA Engineer Lahore",
        noIndex: false,
      },
      {
        path: "/resume",
        label: "Resume",
        title: "Resume",
        description:
          "Curriculum Vitae of Abdul Rauf Bilal — Amazon PPC Specialist & Software QA Engineer.",
        keywords: "Abdul Rauf Bilal Resume, CV Amazon PPC SQA Engineer",
        noIndex: false,
      },
    ],
  };
}

export function createDefaultPortfolioData(): PortfolioData {
  return {
    profile: {
      fullName: "Abdul Rauf Bilal",
      roleTitle: "Amazon PPC Specialist & Software QA Engineer",
      availability: "On-site · Hybrid · Remote",
      bio: "Helping sellers scale profitably across US, UK, UAE & KSA marketplaces while engineering reliable software releases through structured functional, API, and automated QA.",
    },
    contactDetails: {
      email: defaultContactDetails.email,
      phone: defaultContactDetails.phone,
      phoneHref: defaultContactDetails.phoneHref,
      linkedin: defaultContactDetails.linkedin,
      linkedinLabel: defaultContactDetails.linkedinLabel,
      location: defaultContactDetails.location,
      whatsappNumber: WHATSAPP_NUMBER,
    },
    achievements: defaultAchievements.map((item, idx) => ({
      id: `ach-${idx + 1}`,
      display: item.display,
      label: item.label,
      value: item.value,
      suffix: item.suffix,
    })),
    featuredWork: defaultFeaturedWork.map((item) => ({
      id: item.id,
      number: item.number,
      category: item.category,
      title: item.title,
      summary: item.summary,
      metricLabel: item.metricLabel,
      metricValue: item.metricValue,
      highlights: [...item.highlights],
      tools: [...item.tools],
      previewType: item.previewType,
    })),
    serviceAreas: defaultServiceAreas.map((item) => ({
      number: item.number,
      title: item.title,
      description: item.description,
      category: item.category,
    })),
    experience: defaultExperience.map((item) => ({
      id: item.id,
      role: item.role,
      company: item.company,
      dates: item.dates,
      type: item.type,
      description: item.description,
    })),
    skillGroups: {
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
    },
    educationDetails: {
      degree: defaultEducationDetails.degree,
      institution: defaultEducationDetails.institution,
      graduated: defaultEducationDetails.graduated,
      cgpa: defaultEducationDetails.cgpa,
      location: defaultEducationDetails.location,
      summary: defaultEducationDetails.summary,
      focusAreas: defaultEducationDetails.focusAreas.map((area) => ({
        label: area.label,
        title: area.title,
        meta: area.meta,
      })),
    },
    workingProcess: defaultWorkingProcess.map((step) => ({
      number: step.number,
      title: step.title,
      text: step.text,
    })),
    practicePrinciples: defaultPracticePrinciples.map((item) => ({
      number: item.number,
      title: item.title,
      detail: item.detail,
    })),
    cms: createDefaultCmsContent(),
    seo: createDefaultSeoSettings(),
    updatedAt: "2026-12-01T09:00:00.000Z",
  };
}

function createInitialActivity(): ActivityLogEntry[] {
  return [];
}

async function writePortfolioTransaction(
  conn: PoolConnection,
  data: PortfolioData,
): Promise<void> {
  const now = new Date(data.updatedAt || new Date().toISOString());

  await conn.query(
    `INSERT INTO site_profile (
      id, full_name, role_title, availability, bio,
      email, phone, phone_href, whatsapp_number, linkedin, linkedin_label, location, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      full_name = VALUES(full_name),
      role_title = VALUES(role_title),
      availability = VALUES(availability),
      bio = VALUES(bio),
      email = VALUES(email),
      phone = VALUES(phone),
      phone_href = VALUES(phone_href),
      whatsapp_number = VALUES(whatsapp_number),
      linkedin = VALUES(linkedin),
      linkedin_label = VALUES(linkedin_label),
      location = VALUES(location),
      updated_at = VALUES(updated_at)`,
    [
      data.profile.fullName,
      data.profile.roleTitle,
      data.profile.availability,
      data.profile.bio,
      data.contactDetails.email,
      data.contactDetails.phone,
      data.contactDetails.phoneHref,
      data.contactDetails.whatsappNumber,
      data.contactDetails.linkedin,
      data.contactDetails.linkedinLabel,
      data.contactDetails.location,
      now,
    ],
  );

  await conn.query(
    `INSERT INTO education_details (
      id, degree, institution, graduated, cgpa, location, summary, focus_areas_json, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      degree = VALUES(degree),
      institution = VALUES(institution),
      graduated = VALUES(graduated),
      cgpa = VALUES(cgpa),
      location = VALUES(location),
      summary = VALUES(summary),
      focus_areas_json = VALUES(focus_areas_json),
      updated_at = VALUES(updated_at)`,
    [
      data.educationDetails.degree,
      data.educationDetails.institution,
      data.educationDetails.graduated,
      data.educationDetails.cgpa,
      data.educationDetails.location,
      data.educationDetails.summary,
      JSON.stringify(data.educationDetails.focusAreas),
      now,
    ],
  );

  await conn.query("DELETE FROM achievements");
  for (let i = 0; i < data.achievements.length; i++) {
    const item = data.achievements[i];
    await conn.query(
      `INSERT INTO achievements (id, sort_order, display, label, metric_value, suffix)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [item.id || `ach-${i + 1}`, i, item.display, item.label, item.value, item.suffix],
    );
  }

  await conn.query("DELETE FROM featured_work");
  for (let i = 0; i < data.featuredWork.length; i++) {
    const item = data.featuredWork[i];
    await conn.query(
      `INSERT INTO featured_work (
        id, sort_order, number, category, title, summary, metric_label, metric_value,
        highlights_json, tools_json, preview_type
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id || `case-${i + 1}`,
        i,
        item.number,
        item.category,
        item.title,
        item.summary,
        item.metricLabel,
        item.metricValue,
        JSON.stringify(item.highlights),
        JSON.stringify(item.tools),
        item.previewType,
      ],
    );
  }

  await conn.query("DELETE FROM service_areas");
  for (let i = 0; i < data.serviceAreas.length; i++) {
    const item = data.serviceAreas[i];
    await conn.query(
      `INSERT INTO service_areas (sort_order, number, title, description, category)
       VALUES (?, ?, ?, ?, ?)`,
      [i, item.number, item.title, item.description, item.category],
    );
  }

  await conn.query("DELETE FROM experience");
  for (let i = 0; i < data.experience.length; i++) {
    const item = data.experience[i];
    await conn.query(
      `INSERT INTO experience (id, sort_order, role, company, dates, type, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id || `exp-${i + 1}`,
        i,
        item.role,
        item.company,
        item.dates,
        item.type,
        item.description,
      ],
    );
  }

  for (const key of ["ecommerce", "qa"] as const) {
    const group = data.skillGroups[key];
    await conn.query(
      `INSERT INTO skill_groups (group_key, label, tools_json, skills_json)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         label = VALUES(label),
         tools_json = VALUES(tools_json),
         skills_json = VALUES(skills_json)`,
      [key, group.label, JSON.stringify(group.tools), JSON.stringify(group.skills)],
    );
  }

  await conn.query(
    `INSERT INTO portfolio_extras (section_key, payload_json, updated_at)
     VALUES ('working_process', ?, ?), ('practice_principles', ?, ?), ('cms_content', ?, ?)
     ON DUPLICATE KEY UPDATE
       payload_json = VALUES(payload_json),
       updated_at = VALUES(updated_at)`,
    [
      JSON.stringify(data.workingProcess),
      now,
      JSON.stringify(data.practicePrinciples),
      now,
      JSON.stringify(data.cms),
      now,
    ],
  );

  await conn.query(
    `INSERT INTO seo_settings (
      id, site_url, site_name, default_title, title_template, default_description,
      keywords_json, og_title, og_description, twitter_handle,
      google_site_verification, bing_site_verification, allow_indexing, pages_json, updated_at
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      site_url = VALUES(site_url),
      site_name = VALUES(site_name),
      default_title = VALUES(default_title),
      title_template = VALUES(title_template),
      default_description = VALUES(default_description),
      keywords_json = VALUES(keywords_json),
      og_title = VALUES(og_title),
      og_description = VALUES(og_description),
      twitter_handle = VALUES(twitter_handle),
      google_site_verification = VALUES(google_site_verification),
      bing_site_verification = VALUES(bing_site_verification),
      allow_indexing = VALUES(allow_indexing),
      pages_json = VALUES(pages_json),
      updated_at = VALUES(updated_at)`,
    [
      data.seo.siteUrl,
      data.seo.siteName,
      data.seo.defaultTitle,
      data.seo.titleTemplate,
      data.seo.defaultDescription,
      JSON.stringify(data.seo.keywords),
      data.seo.ogTitle,
      data.seo.ogDescription,
      data.seo.twitterHandle,
      data.seo.googleSiteVerification,
      data.seo.bingSiteVerification,
      data.seo.allowIndexing ? 1 : 0,
      JSON.stringify(data.seo.pages),
      now,
    ],
  );
}

async function ensureSeededInDb(): Promise<void> {
  const mem = getMemoryStore();
  if (!mem.dbSeedPromise || mem.dbSeedVersion !== SEED_VERSION) {
    mem.dbSeedVersion = SEED_VERSION;
    mem.dbSeedPromise = (async () => {
      await ensureDbSchema();
      const pool = getDbPool();
      const [[profileRows], [seoRows]] = await Promise.all([
        pool.query<RowDataPacket[]>(
          "SELECT id FROM site_profile WHERE id = 1 LIMIT 1",
        ),
        pool.query<RowDataPacket[]>(
          "SELECT id FROM seo_settings WHERE id = 1 LIMIT 1",
        ),
      ]);

      if (profileRows.length === 0) {
        const defaults = createDefaultPortfolioData();
        const conn = await pool.getConnection();
        try {
          await conn.beginTransaction();
          await writePortfolioTransaction(conn, defaults);
          await conn.commit();
        } catch (err) {
          await conn.rollback();
          throw err;
        } finally {
          conn.release();
        }
      } else if (seoRows.length === 0) {
        const seo = createDefaultSeoSettings();
        const now = new Date();
        await pool.query(
          `INSERT INTO seo_settings (
            id, site_url, site_name, default_title, title_template, default_description,
            keywords_json, og_title, og_description, twitter_handle,
            google_site_verification, bing_site_verification, allow_indexing, pages_json, updated_at
          ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            seo.siteUrl,
            seo.siteName,
            seo.defaultTitle,
            seo.titleTemplate,
            seo.defaultDescription,
            JSON.stringify(seo.keywords),
            seo.ogTitle,
            seo.ogDescription,
            seo.twitterHandle,
            seo.googleSiteVerification,
            seo.bingSiteVerification,
            seo.allowIndexing ? 1 : 0,
            JSON.stringify(seo.pages),
            now,
          ],
        );
      }
    })().catch((err) => {
      mem.dbSeedPromise = undefined;
      mem.dbSeedVersion = undefined;
      throw err;
    });
  }
  return mem.dbSeedPromise;
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const mem = getMemoryStore();
  const defaults = createDefaultPortfolioData();

  try {
    await ensureSeededInDb();
    const pool = getDbPool();

    const [
      [profileRows],
      [eduRows],
      [achRows],
      [workRows],
      [serviceRows],
      [expRows],
      [skillRows],
      [extraRows],
      [seoRows],
    ] = await Promise.all([
      pool.query<RowDataPacket[]>("SELECT * FROM site_profile WHERE id = 1 LIMIT 1"),
      pool.query<RowDataPacket[]>("SELECT * FROM education_details WHERE id = 1 LIMIT 1"),
      pool.query<RowDataPacket[]>("SELECT * FROM achievements ORDER BY sort_order ASC"),
      pool.query<RowDataPacket[]>("SELECT * FROM featured_work ORDER BY sort_order ASC"),
      pool.query<RowDataPacket[]>("SELECT * FROM service_areas ORDER BY sort_order ASC, id ASC"),
      pool.query<RowDataPacket[]>("SELECT * FROM experience ORDER BY sort_order ASC"),
      pool.query<RowDataPacket[]>("SELECT * FROM skill_groups"),
      pool.query<RowDataPacket[]>("SELECT * FROM portfolio_extras"),
      pool.query<RowDataPacket[]>("SELECT * FROM seo_settings WHERE id = 1 LIMIT 1"),
    ]);

    const pRow = profileRows[0];
    const eRow = eduRows[0];
    const sRow = seoRows[0];

    const skillMap = new Map<string, RowDataPacket>();
    for (const row of skillRows) {
      skillMap.set(String(row.group_key), row);
    }

    const extraMap = new Map<string, RowDataPacket>();
    for (const row of extraRows) {
      extraMap.set(String(row.section_key), row);
    }

    const ecomRow = skillMap.get("ecommerce");
    const qaRow = skillMap.get("qa");

    const data: PortfolioData = {
      profile: pRow
        ? {
            fullName: String(pRow.full_name),
            roleTitle: String(pRow.role_title),
            availability: String(pRow.availability),
            bio: String(pRow.bio),
          }
        : defaults.profile,
      contactDetails: pRow
        ? {
            email: String(pRow.email),
            phone: String(pRow.phone),
            phoneHref: String(pRow.phone_href),
            linkedin: String(pRow.linkedin),
            linkedinLabel: String(pRow.linkedin_label),
            location: String(pRow.location),
            whatsappNumber: String(pRow.whatsapp_number),
          }
        : defaults.contactDetails,
      achievements:
        achRows.length > 0
          ? achRows.map((row) => ({
              id: String(row.id),
              display: String(row.display),
              label: String(row.label),
              value: row.metric_value === null ? null : Number(row.metric_value),
              suffix: String(row.suffix ?? ""),
            }))
          : defaults.achievements,
      featuredWork:
        workRows.length > 0
          ? workRows.map((row) => ({
              id: String(row.id),
              number: String(row.number),
              category: String(row.category),
              title: String(row.title),
              summary: String(row.summary),
              metricLabel: String(row.metric_label),
              metricValue: String(row.metric_value),
              highlights: parseJsonColumn<string[]>(row.highlights_json, []),
              tools: parseJsonColumn<string[]>(row.tools_json, []),
              previewType: (row.preview_type || "tacos") as FeaturedPreviewType,
            }))
          : defaults.featuredWork,
      serviceAreas:
        serviceRows.length > 0
          ? serviceRows.map((row) => ({
              number: String(row.number),
              title: String(row.title),
              description: String(row.description),
              category: String(row.category),
            }))
          : defaults.serviceAreas,
      experience:
        expRows.length > 0
          ? expRows.map((row) => ({
              id: String(row.id),
              role: String(row.role),
              company: String(row.company),
              dates: String(row.dates),
              type: String(row.type),
              description: String(row.description),
            }))
          : defaults.experience,
      skillGroups: {
        ecommerce: ecomRow
          ? {
              label: String(ecomRow.label),
              tools: parseJsonColumn<string[]>(ecomRow.tools_json, []),
              skills: parseJsonColumn<string[]>(ecomRow.skills_json, []),
            }
          : defaults.skillGroups.ecommerce,
        qa: qaRow
          ? {
              label: String(qaRow.label),
              tools: parseJsonColumn<string[]>(qaRow.tools_json, []),
              skills: parseJsonColumn<string[]>(qaRow.skills_json, []),
            }
          : defaults.skillGroups.qa,
      },
      educationDetails: eRow
        ? {
            degree: String(eRow.degree),
            institution: String(eRow.institution),
            graduated: String(eRow.graduated),
            cgpa: String(eRow.cgpa),
            location: String(eRow.location),
            summary: String(eRow.summary),
            focusAreas: parseJsonColumn<EducationFocusArea[]>(
              eRow.focus_areas_json,
              defaults.educationDetails.focusAreas,
            ),
          }
        : defaults.educationDetails,
      workingProcess: extraMap.has("working_process")
        ? parseJsonColumn<WorkingProcessStep[]>(
            extraMap.get("working_process")?.payload_json,
            defaults.workingProcess,
          )
        : defaults.workingProcess,
      practicePrinciples: extraMap.has("practice_principles")
        ? parseJsonColumn<PracticePrinciple[]>(
            extraMap.get("practice_principles")?.payload_json,
            defaults.practicePrinciples,
          )
        : defaults.practicePrinciples,
      cms: extraMap.has("cms_content")
        ? (() => {
            const stored = parseJsonColumn<Partial<CmsContent>>(
              extraMap.get("cms_content")?.payload_json,
              {},
            );
            return {
              ...defaults.cms,
              ...stored,
              brand: { ...defaults.cms.brand, ...(stored.brand ?? {}) },
              media: { ...defaults.cms.media, ...(stored.media ?? {}) },
              hero: { ...defaults.cms.hero, ...(stored.hero ?? {}) },
              noonSpotlight: {
                ...defaults.cms.noonSpotlight,
                ...(stored.noonSpotlight ?? {}),
              },
              qaSpotlight: { ...defaults.cms.qaSpotlight, ...(stored.qaSpotlight ?? {}) },
              aboutContent: { ...defaults.cms.aboutContent, ...(stored.aboutContent ?? {}) },
              finalCta: { ...defaults.cms.finalCta, ...(stored.finalCta ?? {}) },
            };
          })()
        : defaults.cms,
      seo: sRow
        ? {
            siteUrl: String(sRow.site_url || defaults.seo.siteUrl),
            siteName: String(sRow.site_name || defaults.seo.siteName),
            defaultTitle: String(sRow.default_title || defaults.seo.defaultTitle),
            titleTemplate: String(sRow.title_template || defaults.seo.titleTemplate),
            defaultDescription: String(
              sRow.default_description || defaults.seo.defaultDescription,
            ),
            keywords: parseJsonColumn<string[]>(sRow.keywords_json, defaults.seo.keywords),
            ogTitle: String(sRow.og_title || defaults.seo.ogTitle),
            ogDescription: String(sRow.og_description || defaults.seo.ogDescription),
            twitterHandle: String(sRow.twitter_handle ?? ""),
            googleSiteVerification: String(sRow.google_site_verification ?? ""),
            bingSiteVerification: String(sRow.bing_site_verification ?? ""),
            allowIndexing: Boolean(sRow.allow_indexing),
            pages: parseJsonColumn<PageSeoOverride[]>(sRow.pages_json, defaults.seo.pages),
          }
        : defaults.seo,
      updatedAt: pRow ? toIsoString(pRow.updated_at) : defaults.updatedAt,
    };

    mem.portfolio = data;
    return data;
  } catch (err) {
    console.error("MySQL getPortfolioData fallback:", err);
    if (mem.portfolio) return mem.portfolio;
    mem.portfolio = defaults;
    return defaults;
  }
}

export async function savePortfolioData(
  nextData: PortfolioData,
  activityMeta?: { section: string; detail: string },
): Promise<{ data: PortfolioData; persistedToDisk: boolean }> {
  const mem = getMemoryStore();
  const payload: PortfolioData = {
    ...nextData,
    updatedAt: new Date().toISOString(),
  };
  mem.portfolio = payload;

  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await writePortfolioTransaction(conn, payload);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    if (activityMeta) {
      await appendActivity({
        action: "Updated",
        section: activityMeta.section,
        detail: activityMeta.detail,
      });
    }

    return { data: payload, persistedToDisk: true };
  } catch (err) {
    console.error("MySQL savePortfolioData fallback:", err);
    return { data: payload, persistedToDisk: false };
  }
}

export async function resetPortfolioData(): Promise<{
  data: PortfolioData;
  persistedToDisk: boolean;
}> {
  const defaults = createDefaultPortfolioData();
  defaults.updatedAt = new Date().toISOString();
  const res = await savePortfolioData(defaults);
  await appendActivity({
    action: "Reset",
    section: "Portfolio Content",
    detail: "Restored all MySQL portfolio tables to canonical defaults",
  });
  return res;
}

export async function getInquiries(): Promise<InquiryRecord[]> {
  const mem = getMemoryStore();
  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM inquiries ORDER BY created_at DESC",
    );
    const list: InquiryRecord[] = rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone ?? ""),
      service: String(row.service),
      budget: String(row.budget ?? ""),
      message: String(row.message),
      status: String(row.status) as InquiryStatus,
      notes: String(row.notes ?? ""),
      source: (String(row.source) === "manual" ? "manual" : "contact_form"),
      createdAt: toIsoString(row.created_at),
      updatedAt: toIsoString(row.updated_at),
    }));
    mem.inquiries = list;
    return list;
  } catch (err) {
    console.error("MySQL getInquiries fallback:", err);
    if (mem.inquiries) return mem.inquiries;
    mem.inquiries = [];
    return [];
  }
}

export async function createInquiry(input: {
  name: string;
  email: string;
  phone?: string;
  service: string;
  budget?: string;
  message: string;
  source?: "contact_form" | "manual";
  notes?: string;
}): Promise<{ inquiry: InquiryRecord; persistedToDisk: boolean }> {
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();
  const inquiry: InquiryRecord = {
    id: `inq-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: (input.phone ?? "").trim(),
    service: input.service.trim(),
    budget: (input.budget ?? "").trim(),
    message: input.message.trim(),
    status: "new",
    notes: (input.notes ?? "").trim(),
    source: input.source ?? "contact_form",
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const mem = getMemoryStore();
  mem.inquiries = [inquiry, ...(mem.inquiries ?? [])];

  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    await pool.query(
      `INSERT INTO inquiries (
        id, name, email, phone, service, budget, message, status, notes, source, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        inquiry.id,
        inquiry.name,
        inquiry.email,
        inquiry.phone,
        inquiry.service,
        inquiry.budget,
        inquiry.message,
        inquiry.status,
        inquiry.notes,
        inquiry.source,
        nowDate,
        nowDate,
      ],
    );

    await appendActivity({
      action: inquiry.source === "manual" ? "Logged" : "Received",
      section: "Inquiries",
      detail: `${inquiry.name} — ${inquiry.service}`,
    });

    return { inquiry, persistedToDisk: true };
  } catch (err) {
    console.error("MySQL createInquiry fallback:", err);
    return { inquiry, persistedToDisk: false };
  }
}

export async function updateInquiry(
  id: string,
  patch: { status?: InquiryStatus; notes?: string },
): Promise<{ inquiry: InquiryRecord | null; persistedToDisk: boolean }> {
  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM inquiries WHERE id = ? LIMIT 1",
      [id],
    );
    if (rows.length === 0) {
      return { inquiry: null, persistedToDisk: true };
    }

    const row = rows[0];
    const nextStatus = patch.status ?? (String(row.status) as InquiryStatus);
    const nextNotes =
      typeof patch.notes === "string" ? patch.notes : String(row.notes ?? "");
    const nowDate = new Date();

    await pool.query(
      "UPDATE inquiries SET status = ?, notes = ?, updated_at = ? WHERE id = ?",
      [nextStatus, nextNotes, nowDate, id],
    );

    const updated: InquiryRecord = {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone ?? ""),
      service: String(row.service),
      budget: String(row.budget ?? ""),
      message: String(row.message),
      status: nextStatus,
      notes: nextNotes,
      source: String(row.source) === "manual" ? "manual" : "contact_form",
      createdAt: toIsoString(row.created_at),
      updatedAt: nowDate.toISOString(),
    };

    const mem = getMemoryStore();
    if (mem.inquiries) {
      mem.inquiries = mem.inquiries.map((item) => (item.id === id ? updated : item));
    }

    await appendActivity({
      action: "Updated",
      section: "Inquiries",
      detail: `${updated.name} marked as ${updated.status.replace("_", " ")}`,
    });

    return { inquiry: updated, persistedToDisk: true };
  } catch (err) {
    console.error("MySQL updateInquiry fallback:", err);
    return { inquiry: null, persistedToDisk: false };
  }
}

export async function deleteInquiry(
  id: string,
): Promise<{ deleted: boolean; persistedToDisk: boolean }> {
  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT name FROM inquiries WHERE id = ? LIMIT 1",
      [id],
    );
    if (rows.length === 0) {
      return { deleted: false, persistedToDisk: true };
    }
    const targetName = String(rows[0].name);
    await pool.query("DELETE FROM inquiries WHERE id = ?", [id]);

    const mem = getMemoryStore();
    if (mem.inquiries) {
      mem.inquiries = mem.inquiries.filter((item) => item.id !== id);
    }

    await appendActivity({
      action: "Deleted",
      section: "Inquiries",
      detail: `Removed inquiry from ${targetName}`,
    });

    return { deleted: true, persistedToDisk: true };
  } catch (err) {
    console.error("MySQL deleteInquiry fallback:", err);
    return { deleted: false, persistedToDisk: false };
  }
}

export async function getActivityLog(): Promise<ActivityLogEntry[]> {
  const mem = getMemoryStore();
  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 30",
    );
    const list: ActivityLogEntry[] = rows.map((row) => ({
      id: String(row.id),
      action: String(row.action),
      section: String(row.section),
      detail: String(row.detail),
      timestamp: toIsoString(row.created_at),
    }));
    mem.activity = list;
    return list;
  } catch (err) {
    console.error("MySQL getActivityLog fallback:", err);
    if (mem.activity) return mem.activity;
    const initial = createInitialActivity();
    mem.activity = initial;
    return initial;
  }
}

export async function appendActivity(entry: {
  action: string;
  section: string;
  detail: string;
}): Promise<void> {
  const nowDate = new Date();
  const nextEntry: ActivityLogEntry = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    action: entry.action,
    section: entry.section,
    detail: entry.detail,
    timestamp: nowDate.toISOString(),
  };

  const mem = getMemoryStore();
  mem.activity = [nextEntry, ...(mem.activity ?? [])].slice(0, 30);

  try {
    await ensureDbSchema();
    const pool = getDbPool();
    await pool.query(
      `INSERT INTO activity_logs (id, action, section, detail, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [nextEntry.id, nextEntry.action, nextEntry.section, nextEntry.detail, nowDate],
    );
  } catch (err) {
    console.error("MySQL appendActivity fallback:", err);
  }
}

export async function recordAnalyticsEvent(input: {
  eventType: "pageview" | "whatsapp_click";
  path: string;
  referrer?: string;
}): Promise<void> {
  try {
    await ensureDbSchema();
    const pool = getDbPool();
    await pool.query(
      `INSERT INTO analytics_events (event_type, path, referrer, created_at)
       VALUES (?, ?, ?, ?)`,
      [
        input.eventType,
        input.path.slice(0, 255),
        (input.referrer ?? "").slice(0, 500),
        new Date(),
      ],
    );
  } catch (err) {
    console.error("MySQL recordAnalyticsEvent error:", err);
  }
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  try {
    await ensureDbSchema();
    const pool = getDbPool();
    const [[totals], [today], [wa], [topRows]] = await Promise.all([
      pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM analytics_events WHERE event_type = 'pageview'",
      ),
      pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM analytics_events WHERE event_type = 'pageview' AND created_at >= CURDATE()",
      ),
      pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS cnt FROM analytics_events WHERE event_type = 'whatsapp_click'",
      ),
      pool.query<RowDataPacket[]>(
        `SELECT path, COUNT(*) AS views
         FROM analytics_events
         WHERE event_type = 'pageview'
         GROUP BY path
         ORDER BY views DESC
         LIMIT 6`,
      ),
    ]);

    return {
      totalPageviews: Number(totals[0]?.cnt ?? 0),
      todayPageviews: Number(today[0]?.cnt ?? 0),
      whatsappClicks: Number(wa[0]?.cnt ?? 0),
      topPages: topRows.map((row) => ({
        path: String(row.path),
        views: Number(row.views ?? 0),
      })),
    };
  } catch (err) {
    console.error("MySQL getAnalyticsSummary error:", err);
    return {
      totalPageviews: 0,
      todayPageviews: 0,
      whatsappClicks: 0,
      topPages: [],
    };
  }
}

export async function clearAnalyticsEvents(): Promise<void> {
  try {
    await ensureDbSchema();
    const pool = getDbPool();
    await pool.query("TRUNCATE TABLE analytics_events");
    await appendActivity({
      action: "Cleared",
      section: "Analytics",
      detail: "Reset visitor pageview and WhatsApp click counters",
    });
  } catch (err) {
    console.error("MySQL clearAnalyticsEvents error:", err);
  }
}

export async function getStorageDiagnostics() {
  const cfg = getDbConfig();
  try {
    await ensureSeededInDb();
    const pool = getDbPool();
    await pool.query("SELECT 1");
    return {
      diskWritable: true,
      storageBackend: "mysql" as const,
      dbHost: cfg.host,
      dbPort: cfg.port,
      dbName: cfg.database,
      dbConnected: true,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Database connection failed";
    return {
      diskWritable: false,
      storageBackend: "memory" as const,
      dbHost: cfg.host,
      dbPort: cfg.port,
      dbName: cfg.database,
      dbConnected: false,
      dbError: message,
    };
  }
}
