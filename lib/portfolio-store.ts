import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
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
import { createDefaultCmsContent } from "@/lib/cms-defaults";
import {
  createSupabaseAdminClient,
  createSupabasePublicClient,
} from "@/lib/supabase/admin";
import { getSupabaseConfig } from "@/lib/supabase/config";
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

interface MemoryStore {
  portfolio?: PortfolioData;
  inquiries?: InquiryRecord[];
  activity?: ActivityLogEntry[];
  seedPromise?: Promise<void>;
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
          "Toolkit spanning Helium 10, Jungle Scout, Seller Central, Brand Analytics, Cypress, Postman, JMeter, Katalon, and PostgreSQL.",
        keywords: "Helium 10, Seller Central, Cypress, Postman, JMeter, QA Tools",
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

function getReadClient(): SupabaseClient | null {
  return createSupabaseAdminClient() || createSupabasePublicClient();
}

async function writePortfolioToSupabase(
  supabase: SupabaseClient,
  data: PortfolioData,
): Promise<void> {
  const now = new Date(data.updatedAt || new Date().toISOString()).toISOString();

  const { error: profileErr } = await supabase.from("site_profile").upsert(
    {
      id: 1,
      full_name: data.profile.fullName,
      role_title: data.profile.roleTitle,
      availability: data.profile.availability,
      bio: data.profile.bio,
      email: data.contactDetails.email,
      phone: data.contactDetails.phone,
      phone_href: data.contactDetails.phoneHref,
      whatsapp_number: data.contactDetails.whatsappNumber,
      linkedin: data.contactDetails.linkedin,
      linkedin_label: data.contactDetails.linkedinLabel,
      location: data.contactDetails.location,
      updated_at: now,
    },
    { onConflict: "id" },
  );
  if (profileErr) throw profileErr;

  const { error: eduErr } = await supabase.from("education_details").upsert(
    {
      id: 1,
      degree: data.educationDetails.degree,
      institution: data.educationDetails.institution,
      graduated: data.educationDetails.graduated,
      cgpa: data.educationDetails.cgpa,
      location: data.educationDetails.location,
      summary: data.educationDetails.summary,
      focus_areas_json: data.educationDetails.focusAreas,
      updated_at: now,
    },
    { onConflict: "id" },
  );
  if (eduErr) throw eduErr;

  const { error: delAchErr } = await supabase
    .from("achievements")
    .delete()
    .neq("id", "");
  if (delAchErr) throw delAchErr;
  if (data.achievements.length > 0) {
    const { error } = await supabase.from("achievements").insert(
      data.achievements.map((item, i) => ({
        id: item.id || `ach-${i + 1}`,
        sort_order: i,
        display: item.display,
        label: item.label,
        metric_value: item.value,
        suffix: item.suffix,
      })),
    );
    if (error) throw error;
  }

  const { error: delWorkErr } = await supabase
    .from("featured_work")
    .delete()
    .neq("id", "");
  if (delWorkErr) throw delWorkErr;
  if (data.featuredWork.length > 0) {
    const { error } = await supabase.from("featured_work").insert(
      data.featuredWork.map((item, i) => ({
        id: item.id || `case-${i + 1}`,
        sort_order: i,
        number: item.number,
        category: item.category,
        title: item.title,
        summary: item.summary,
        metric_label: item.metricLabel,
        metric_value: item.metricValue,
        highlights_json: item.highlights,
        tools_json: item.tools,
        preview_type: item.previewType,
      })),
    );
    if (error) throw error;
  }

  const { error: delSvcErr } = await supabase
    .from("service_areas")
    .delete()
    .gt("id", 0);
  if (delSvcErr) throw delSvcErr;
  if (data.serviceAreas.length > 0) {
    const { error } = await supabase.from("service_areas").insert(
      data.serviceAreas.map((item, i) => ({
        sort_order: i,
        number: item.number,
        title: item.title,
        description: item.description,
        category: item.category,
      })),
    );
    if (error) throw error;
  }

  const { error: delExpErr } = await supabase
    .from("experience")
    .delete()
    .neq("id", "");
  if (delExpErr) throw delExpErr;
  if (data.experience.length > 0) {
    const { error } = await supabase.from("experience").insert(
      data.experience.map((item, i) => ({
        id: item.id || `exp-${i + 1}`,
        sort_order: i,
        role: item.role,
        company: item.company,
        dates: item.dates,
        type: item.type,
        description: item.description,
      })),
    );
    if (error) throw error;
  }

  const { error: skillErr } = await supabase.from("skill_groups").upsert(
    [
      {
        group_key: "ecommerce",
        label: data.skillGroups.ecommerce.label,
        tools_json: data.skillGroups.ecommerce.tools,
        skills_json: data.skillGroups.ecommerce.skills,
      },
      {
        group_key: "qa",
        label: data.skillGroups.qa.label,
        tools_json: data.skillGroups.qa.tools,
        skills_json: data.skillGroups.qa.skills,
      },
    ],
    { onConflict: "group_key" },
  );
  if (skillErr) throw skillErr;

  const { error: extrasErr } = await supabase.from("portfolio_extras").upsert(
    [
      {
        section_key: "working_process",
        payload_json: data.workingProcess,
        updated_at: now,
      },
      {
        section_key: "practice_principles",
        payload_json: data.practicePrinciples,
        updated_at: now,
      },
      {
        section_key: "cms_content",
        payload_json: data.cms,
        updated_at: now,
      },
    ],
    { onConflict: "section_key" },
  );
  if (extrasErr) throw extrasErr;

  const { error: seoErr } = await supabase.from("seo_settings").upsert(
    {
      id: 1,
      site_url: data.seo.siteUrl,
      site_name: data.seo.siteName,
      default_title: data.seo.defaultTitle,
      title_template: data.seo.titleTemplate,
      default_description: data.seo.defaultDescription,
      keywords_json: data.seo.keywords,
      og_title: data.seo.ogTitle,
      og_description: data.seo.ogDescription,
      twitter_handle: data.seo.twitterHandle,
      google_site_verification: data.seo.googleSiteVerification,
      bing_site_verification: data.seo.bingSiteVerification,
      allow_indexing: data.seo.allowIndexing,
      pages_json: data.seo.pages,
      updated_at: now,
    },
    { onConflict: "id" },
  );
  if (seoErr) throw seoErr;
}

async function ensureSeededInSupabase(): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const mem = getMemoryStore();
  if (!mem.seedPromise) {
    mem.seedPromise = (async () => {
      const { data: profileRow, error } = await admin
        .from("site_profile")
        .select("id")
        .eq("id", 1)
        .maybeSingle();

      if (error) throw error;
      if (!profileRow) {
        const defaults = createDefaultPortfolioData();
        await writePortfolioToSupabase(admin, defaults);
      }
    })().catch((err) => {
      mem.seedPromise = undefined;
      throw err;
    });
  }
  return mem.seedPromise;
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const mem = getMemoryStore();
  const defaults = createDefaultPortfolioData();
  const supabase = getReadClient();
  if (!supabase) {
    return mem.portfolio ?? defaults;
  }

  try {
    await ensureSeededInSupabase();

    const [
      profileRes,
      eduRes,
      achRes,
      workRes,
      svcRes,
      expRes,
      skillRes,
      extrasRes,
      seoRes,
    ] = await Promise.all([
      supabase.from("site_profile").select("*").eq("id", 1).maybeSingle(),
      supabase.from("education_details").select("*").eq("id", 1).maybeSingle(),
      supabase.from("achievements").select("*").order("sort_order", { ascending: true }),
      supabase.from("featured_work").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("service_areas")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase.from("experience").select("*").order("sort_order", { ascending: true }),
      supabase.from("skill_groups").select("*"),
      supabase.from("portfolio_extras").select("*"),
      supabase.from("seo_settings").select("*").eq("id", 1).maybeSingle(),
    ]);

    const pRow = profileRes.data;
    const eRow = eduRes.data;
    const sRow = seoRes.data;
    const achRows = achRes.data ?? [];
    const workRows = workRes.data ?? [];
    const serviceRows = svcRes.data ?? [];
    const expRows = expRes.data ?? [];
    const skillRows = skillRes.data ?? [];
    const extraRows = extrasRes.data ?? [];

    const skillMap = new Map<string, Record<string, unknown>>();
    for (const row of skillRows) {
      skillMap.set(String(row.group_key), row as Record<string, unknown>);
    }

    const extraMap = new Map<string, Record<string, unknown>>();
    for (const row of extraRows) {
      extraMap.set(String(row.section_key), row as Record<string, unknown>);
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
    console.error("Supabase getPortfolioData fallback:", err);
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

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { data: payload, persistedToDisk: false };
  }

  try {
    await writePortfolioToSupabase(admin, payload);

    if (activityMeta) {
      await appendActivity({
        action: "Updated",
        section: activityMeta.section,
        detail: activityMeta.detail,
      });
    }

    return { data: payload, persistedToDisk: true };
  } catch (err) {
    console.error("Supabase savePortfolioData error:", err);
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
    detail: "Restored all Supabase PostgreSQL portfolio tables to canonical defaults",
  });
  return res;
}

export async function getInquiries(): Promise<InquiryRecord[]> {
  const mem = getMemoryStore();
  const admin = createSupabaseAdminClient();
  if (!admin) return mem.inquiries ?? [];

  try {
    const { data, error } = await admin
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const list: InquiryRecord[] = (data ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      phone: String(row.phone ?? ""),
      service: String(row.service),
      budget: String(row.budget ?? ""),
      message: String(row.message),
      status: String(row.status) as InquiryStatus,
      notes: String(row.notes ?? ""),
      source: String(row.source) === "manual" ? "manual" : "contact_form",
      createdAt: toIsoString(row.created_at),
      updatedAt: toIsoString(row.updated_at),
    }));
    mem.inquiries = list;
    return list;
  } catch (err) {
    console.error("Supabase getInquiries fallback:", err);
    return mem.inquiries ?? [];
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
  const nowIso = new Date().toISOString();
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

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { inquiry, persistedToDisk: false };
  }

  try {
    const { error } = await admin.from("inquiries").insert({
      id: inquiry.id,
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      service: inquiry.service,
      budget: inquiry.budget,
      message: inquiry.message,
      status: inquiry.status,
      notes: inquiry.notes,
      source: inquiry.source,
      created_at: nowIso,
      updated_at: nowIso,
    });
    if (error) throw error;

    await appendActivity({
      action: inquiry.source === "manual" ? "Logged" : "Received",
      section: "Inquiries",
      detail: `${inquiry.name} — ${inquiry.service}`,
    });

    return { inquiry, persistedToDisk: true };
  } catch (err) {
    console.error("Supabase createInquiry error:", err);
    return { inquiry, persistedToDisk: false };
  }
}

export async function updateInquiry(
  id: string,
  patch: { status?: InquiryStatus; notes?: string },
): Promise<{ inquiry: InquiryRecord | null; persistedToDisk: boolean }> {
  const admin = createSupabaseAdminClient();
  if (!admin) return { inquiry: null, persistedToDisk: false };

  try {
    const { data: existing, error: fetchErr } = await admin
      .from("inquiries")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existing) return { inquiry: null, persistedToDisk: true };

    const nextStatus = patch.status ?? (String(existing.status) as InquiryStatus);
    const nextNotes =
      typeof patch.notes === "string" ? patch.notes : String(existing.notes ?? "");
    const nowIso = new Date().toISOString();

    const { error: updateErr } = await admin
      .from("inquiries")
      .update({
        status: nextStatus,
        notes: nextNotes,
        updated_at: nowIso,
      })
      .eq("id", id);

    if (updateErr) throw updateErr;

    const updated: InquiryRecord = {
      id: String(existing.id),
      name: String(existing.name),
      email: String(existing.email),
      phone: String(existing.phone ?? ""),
      service: String(existing.service),
      budget: String(existing.budget ?? ""),
      message: String(existing.message),
      status: nextStatus,
      notes: nextNotes,
      source: String(existing.source) === "manual" ? "manual" : "contact_form",
      createdAt: toIsoString(existing.created_at),
      updatedAt: nowIso,
    };

    await appendActivity({
      action: "Updated",
      section: "Inquiries",
      detail: `${updated.name} marked as ${updated.status.replace("_", " ")}`,
    });

    return { inquiry: updated, persistedToDisk: true };
  } catch (err) {
    console.error("Supabase updateInquiry error:", err);
    return { inquiry: null, persistedToDisk: false };
  }
}

export async function deleteInquiry(
  id: string,
): Promise<{ deleted: boolean; persistedToDisk: boolean }> {
  const admin = createSupabaseAdminClient();
  if (!admin) return { deleted: false, persistedToDisk: false };

  try {
    const { data: existing, error: fetchErr } = await admin
      .from("inquiries")
      .select("name")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr) throw fetchErr;
    if (!existing) return { deleted: false, persistedToDisk: true };

    const { error: delErr } = await admin.from("inquiries").delete().eq("id", id);
    if (delErr) throw delErr;

    await appendActivity({
      action: "Deleted",
      section: "Inquiries",
      detail: `Removed inquiry from ${String(existing.name)}`,
    });

    return { deleted: true, persistedToDisk: true };
  } catch (err) {
    console.error("Supabase deleteInquiry error:", err);
    return { deleted: false, persistedToDisk: false };
  }
}

export async function getActivityLog(): Promise<ActivityLogEntry[]> {
  const mem = getMemoryStore();
  const admin = createSupabaseAdminClient();
  if (!admin) return mem.activity ?? [];

  try {
    const { data, error } = await admin
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) throw error;

    const list: ActivityLogEntry[] = (data ?? []).map((row) => ({
      id: String(row.id),
      action: String(row.action),
      section: String(row.section),
      detail: String(row.detail),
      timestamp: toIsoString(row.created_at),
    }));
    mem.activity = list;
    return list;
  } catch (err) {
    console.error("Supabase getActivityLog fallback:", err);
    return mem.activity ?? [];
  }
}

export async function appendActivity(entry: {
  action: string;
  section: string;
  detail: string;
}): Promise<void> {
  const nowIso = new Date().toISOString();
  const nextEntry: ActivityLogEntry = {
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    action: entry.action,
    section: entry.section,
    detail: entry.detail,
    timestamp: nowIso,
  };

  const mem = getMemoryStore();
  mem.activity = [nextEntry, ...(mem.activity ?? [])].slice(0, 30);

  const admin = createSupabaseAdminClient();
  if (!admin) return;

  try {
    await admin.from("activity_logs").insert({
      id: nextEntry.id,
      action: nextEntry.action,
      section: nextEntry.section,
      detail: nextEntry.detail,
      created_at: nowIso,
    });
  } catch (err) {
    console.error("Supabase appendActivity error:", err);
  }
}

export async function recordAnalyticsEvent(input: {
  eventType: "pageview" | "whatsapp_click";
  path: string;
  referrer?: string;
}): Promise<void> {
  const admin = createSupabaseAdminClient() || createSupabasePublicClient();
  if (!admin) return;

  try {
    await admin.from("analytics_events").insert({
      event_type: input.eventType,
      path: input.path.slice(0, 255),
      referrer: (input.referrer ?? "").slice(0, 500),
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Supabase recordAnalyticsEvent error:", err);
  }
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      totalPageviews: 0,
      todayPageviews: 0,
      whatsappClicks: 0,
      topPages: [],
    };
  }

  try {
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const [totalRes, todayRes, waRes, pathsRes] = await Promise.all([
      admin
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("event_type", "pageview"),
      admin
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("event_type", "pageview")
        .gte("created_at", startOfToday.toISOString()),
      admin
        .from("analytics_events")
        .select("id", { count: "exact", head: true })
        .eq("event_type", "whatsapp_click"),
      admin
        .from("analytics_events")
        .select("path")
        .eq("event_type", "pageview")
        .order("created_at", { ascending: false })
        .limit(1000),
    ]);

    const counts = new Map<string, number>();
    for (const row of pathsRes.data ?? []) {
      const p = String(row.path || "/");
      counts.set(p, (counts.get(p) ?? 0) + 1);
    }

    const topPages = Array.from(counts.entries())
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    return {
      totalPageviews: totalRes.count ?? 0,
      todayPageviews: todayRes.count ?? 0,
      whatsappClicks: waRes.count ?? 0,
      topPages,
    };
  } catch (err) {
    console.error("Supabase getAnalyticsSummary error:", err);
    return {
      totalPageviews: 0,
      todayPageviews: 0,
      whatsappClicks: 0,
      topPages: [],
    };
  }
}

export async function clearAnalyticsEvents(): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  try {
    await admin.from("analytics_events").delete().gt("id", 0);
    await appendActivity({
      action: "Cleared",
      section: "Analytics",
      detail: "Reset visitor pageview and WhatsApp click counters",
    });
  } catch (err) {
    console.error("Supabase clearAnalyticsEvents error:", err);
  }
}

export async function getStorageDiagnostics() {
  const cfg = getSupabaseConfig();
  const host = cfg.url ? new URL(cfg.url).hostname : "unconfigured";
  const admin = createSupabaseAdminClient();

  if (!admin) {
    return {
      diskWritable: false,
      storageBackend: "memory" as const,
      dbHost: host,
      dbPort: 443,
      dbName: "postgres",
      dbConnected: false,
      dbError: "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
    };
  }

  try {
    await ensureSeededInSupabase();
    const { error } = await admin
      .from("site_profile")
      .select("id", { count: "exact", head: true });
    if (error) throw error;

    return {
      diskWritable: true,
      storageBackend: "supabase" as const,
      dbHost: host,
      dbPort: 443,
      dbName: "postgres",
      dbConnected: true,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Supabase connection failed";
    return {
      diskWritable: false,
      storageBackend: "memory" as const,
      dbHost: host,
      dbPort: 443,
      dbName: "postgres",
      dbConnected: false,
      dbError: message,
    };
  }
}
