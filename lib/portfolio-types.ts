export type FeaturedPreviewType = "tacos" | "ranking" | "qa";

export interface ContactDetails {
  email: string;
  phone: string;
  phoneHref: string;
  linkedin: string;
  linkedinLabel: string;
  location: string;
  whatsappNumber: string;
}

export interface ProfileSettings {
  fullName: string;
  roleTitle: string;
  availability: string;
  bio: string;
}

export interface AchievementItem {
  id: string;
  display: string;
  label: string;
  value: number | null;
  suffix: string;
}

export interface FeaturedProject {
  id: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  metricLabel: string;
  metricValue: string;
  highlights: string[];
  tools: string[];
  previewType: FeaturedPreviewType;
}

export interface ServiceAreaItem {
  number: string;
  title: string;
  description: string;
  category: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  dates: string;
  type: string;
  description: string;
}

export interface SkillGroupItem {
  label: string;
  tools: string[];
  skills: string[];
}

export interface SkillGroups {
  ecommerce: SkillGroupItem;
  qa: SkillGroupItem;
}

export interface EducationFocusArea {
  label: string;
  title: string;
  meta: string;
}

export interface EducationDetails {
  degree: string;
  institution: string;
  graduated: string;
  cgpa: string;
  location: string;
  summary: string;
  focusAreas: EducationFocusArea[];
}

export interface WorkingProcessStep {
  number: string;
  title: string;
  text: string;
}

export interface PracticePrinciple {
  number: string;
  title: string;
  detail: string;
}

export type SeoPageKey =
  | "/"
  | "/about"
  | "/services"
  | "/experience"
  | "/skills"
  | "/achievements"
  | "/contact"
  | "/resume";

export interface PageSeoOverride {
  path: SeoPageKey;
  label: string;
  title: string;
  description: string;
  keywords: string;
  noIndex: boolean;
}

export interface SeoSettings {
  siteUrl: string;
  siteName: string;
  defaultTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  twitterHandle: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
  allowIndexing: boolean;
  pages: PageSeoOverride[];
}

export interface CmsHeroBadge {
  title: string;
  subtitle: string;
  brand: string;
}

export interface CmsHeroStat {
  id: string;
  num: number;
  suffix: string;
  label: string;
}

export interface CmsMarketplaceCard {
  tag: string;
  title: string;
  description: string;
  pills: string[];
}

export interface CmsHighlightRow {
  title: string;
  description: string;
}

export interface CmsAccordionItem {
  code: string;
  title: string;
  body: string;
}

export interface CmsContent {
  brand: {
    wordmark: string;
    logoUrl: string;
    footerCopyright: string;
  };
  media: {
    heroPortraitUrl: string;
    aboutPortraitUrl: string;
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineLine3: string;
    intro: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    availabilityPrefix: string;
    availabilityTitle: string;
    badges: CmsHeroBadge[];
    stats: CmsHeroStat[];
  };
  marketplaces: CmsMarketplaceCard[];
  noonSpotlight: {
    eyebrow: string;
    title: string;
    titleHighlight: string;
    description: string;
    ctaLabel: string;
    highlights: CmsHighlightRow[];
  };
  qaSpotlight: {
    eyebrow: string;
    roleTitle: string;
    roleMeta: string;
    description: string;
  };
  aboutContent: {
    homeSummary: string;
    pageEyebrow: string;
    pageTitle: string;
    pageTitleHighlight: string;
    bioLede: string;
    bioParagraph1: string;
    bioParagraph2: string;
    expertiseTags: string[];
    markets: string[];
  };
  engagementAccordion: CmsAccordionItem[];
  finalCta: {
    headline: string;
    description: string;
    ctaLabel: string;
    contactTitle: string;
    contactSubtitle: string;
  };
}

export interface PortfolioData {
  profile: ProfileSettings;
  contactDetails: ContactDetails;
  achievements: AchievementItem[];
  featuredWork: FeaturedProject[];
  serviceAreas: ServiceAreaItem[];
  experience: ExperienceItem[];
  skillGroups: SkillGroups;
  educationDetails: EducationDetails;
  workingProcess: WorkingProcessStep[];
  practicePrinciples: PracticePrinciple[];
  cms: CmsContent;
  seo: SeoSettings;
  updatedAt: string;
}

export type InquiryStatus = "new" | "in_progress" | "replied" | "archived";

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  notes: string;
  source: "contact_form" | "manual";
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogEntry {
  id: string;
  action: string;
  section: string;
  detail: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  totalPageviews: number;
  todayPageviews: number;
  whatsappClicks: number;
  topPages: Array<{ path: string; views: number }>;
}
