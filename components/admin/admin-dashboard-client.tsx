"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe2,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  PenSquare,
  RefreshCw,
  Settings,
  Wrench,
  X,
} from "lucide-react";
import type {
  ActivityLogEntry,
  AnalyticsSummary,
  InquiryRecord,
  PortfolioData,
} from "@/lib/portfolio-types";
import { OverviewTab, type AdminTabId } from "@/components/admin/overview-tab";
import { InquiriesTab } from "@/components/admin/inquiries-tab";
import { CmsEditor } from "@/components/admin/cms-editor";
import { MediaTab } from "@/components/admin/media-tab";
import { SeoEditor } from "@/components/admin/seo-editor";
import {
  AchievementsEditor,
  CaseStudiesEditor,
  ExperienceEditor,
  ServicesEditor,
  SettingsEditor,
  SkillsEditor,
} from "@/components/admin/content-editors";

const TAB_META: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Command Overview",
    subtitle: "Portfolio health, inquiry pipeline, and recent updates",
  },
  cms: {
    title: "Site CMS Studio",
    subtitle: "Edit hero banner, marketplaces, about bio, process steps, CTAs, and portraits",
  },
  media: {
    title: "Media Library",
    subtitle: "Upload, preview, manage, and assign logos & portraits across your portfolio",
  },
  inquiries: {
    title: "Inquiries Inbox",
    subtitle: "Triage client leads, update statuses, and reply on WhatsApp or Email",
  },
  "case-studies": {
    title: "Featured Case Studies",
    subtitle: "Manage Selected Work cards shown on the homepage",
  },
  services: {
    title: "Services Manager",
    subtitle: "Edit Amazon, Noon, and QA service offerings",
  },
  experience: {
    title: "Experience & Education",
    subtitle: "Manage career timeline roles and academic credentials",
  },
  skills: {
    title: "Skills & Tools",
    subtitle: "Curate E-Commerce and Software QA toolsets",
  },
  achievements: {
    title: "Verified Outcomes",
    subtitle: "Manage headline portfolio KPIs and metrics",
  },
  seo: {
    title: "SEO & Search Studio",
    subtitle: "Control meta tags, OpenGraph, sitemap.xml, robots.txt, and search verification",
  },
  settings: {
    title: "Profile & Contact Settings",
    subtitle: "Configure contact details, WhatsApp routing, and JSON backups",
  },
};

export function AdminDashboardClient({
  initialPortfolio,
  initialInquiries,
  initialActivity,
  initialAnalytics,
  diskWritable,
  dbLabel,
  dbConnected,
  adminEmail,
}: {
  initialPortfolio: PortfolioData;
  initialInquiries: InquiryRecord[];
  initialActivity: ActivityLogEntry[];
  initialAnalytics: AnalyticsSummary;
  diskWritable: boolean;
  dbLabel?: string;
  dbConnected?: boolean;
  adminEmail: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [portfolio, setPortfolio] = useState<PortfolioData>(initialPortfolio);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(initialInquiries);
  const [activity, setActivity] = useState<ActivityLogEntry[]>(initialActivity);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(initialAnalytics);
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(
    initialInquiries[0]?.id ?? null,
  );
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const newInquiriesCount = inquiries.filter((i) => i.status === "new").length;

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3400);
  }

  async function refreshAll() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        showToast("Could not refresh dashboard data.");
        return;
      }
      const json = (await res.json()) as {
        portfolio: PortfolioData;
        inquiries: InquiryRecord[];
        activity: ActivityLogEntry[];
        analytics: AnalyticsSummary;
      };
      setPortfolio(json.portfolio);
      setInquiries(json.inquiries);
      setActivity(json.activity);
      if (json.analytics) setAnalytics(json.analytics);
      showToast("Dashboard synced");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleSavePortfolio(
    patch: Partial<PortfolioData>,
    section: string,
    detail: string,
  ) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: patch, section, detail }),
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = (await res.json()) as {
        data?: PortfolioData;
        message?: string;
        persistedToDisk?: boolean;
      };
      if (!res.ok || !json.data) {
        showToast(json.message || "Failed to save changes.");
        return;
      }
      setPortfolio(json.data);
      showToast(
        json.persistedToDisk
          ? `${section} saved & published live`
          : `${section} saved in session memory`,
      );
      await refreshAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleResetPortfolio() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/portfolio/reset", {
        method: "POST",
      });
      const json = (await res.json()) as { data?: PortfolioData; message?: string };
      if (!res.ok || !json.data) {
        showToast(json.message || "Could not reset portfolio.");
        return;
      }
      setPortfolio(json.data);
      showToast("Restored default portfolio content");
      await refreshAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleResetAnalytics() {
    const res = await fetch("/api/admin/analytics", { method: "DELETE" });
    if (!res.ok) {
      showToast("Could not reset analytics.");
      return;
    }
    showToast("Visitor analytics reset to 0");
    await refreshAll();
  }

  async function handleSignOut() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function selectTab(tab: AdminTabId) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  }

  const navItems: Array<{
    group: string;
    items: Array<{ id: AdminTabId; label: string; icon: typeof LayoutDashboard; badge?: number }>;
  }> = [
    {
      group: "Operations",
      items: [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        {
          id: "inquiries",
          label: "Inquiries Inbox",
          icon: Inbox,
          badge: newInquiriesCount > 0 ? newInquiriesCount : undefined,
        },
      ],
    },
    {
      group: "Portfolio Content",
      items: [
        { id: "cms", label: "Site CMS", icon: PenSquare },
        { id: "media", label: "Media Library", icon: ImageIcon },
        { id: "case-studies", label: "Case Studies", icon: FolderKanban },
        { id: "services", label: "Services", icon: Layers },
        { id: "experience", label: "Experience & Edu", icon: BriefcaseBusiness },
        { id: "skills", label: "Skills & Tools", icon: Wrench },
        { id: "achievements", label: "Achievements", icon: Award },
      ],
    },
    {
      group: "Configuration",
      items: [
        { id: "seo", label: "SEO & Search", icon: Globe2 },
        { id: "settings", label: "Profile & Contact", icon: Settings },
      ],
    },
  ];

  const meta = TAB_META[activeTab];

  return (
    <div className="admin-shell">
      <div
        className={`admin-backdrop${mobileMenuOpen ? " is-open" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside className={`admin-sidebar${mobileMenuOpen ? " is-open" : ""}`}>
        <div className="admin-brand" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <span className="admin-brand-title">ABDUL RAUF BILAL</span>
            <span className="admin-brand-sub">Admin Studio</span>
          </div>
          {mobileMenuOpen && (
            <button
              type="button"
              className="admin-icon-toggle"
              style={{ position: "static" }}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav aria-label="Admin sections" style={{ display: "grid", gap: "10px" }}>
          {navItems.map((section) => (
            <div key={section.group} className="admin-nav-group">
              <div className="admin-nav-label">{section.group}</div>
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`admin-nav-btn${active ? " is-active" : ""}`}
                    onClick={() => selectTab(item.id)}
                  >
                    <span className="admin-nav-btn-left">
                      <Icon size={15} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="admin-nav-badge">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ padding: "0 4px 6px", fontSize: "11.5px", color: "var(--text-muted)" }}>
            Signed in as <strong style={{ color: "var(--text-secondary)" }}>{adminEmail}</strong>
          </div>
          <Link className="admin-link-btn" href="/" target="_blank">
            <span>View Live Portfolio</span>
            <ExternalLink size={13} />
          </Link>
          <Link className="admin-link-btn" href="/resume" target="_blank">
            <span>View Printable Resume</span>
            <FileText size={13} />
          </Link>
          <button
            type="button"
            className="admin-link-btn"
            style={{ color: "#f6a6a9" }}
            onClick={handleSignOut}
          >
            <span>Sign Out</span>
            <LogOut size={13} />
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="admin-topbar-title">{meta.title}</h1>
              <p className="admin-topbar-sub">{meta.subtitle}</p>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <span
              className="admin-status-pill"
              title={dbLabel || "Database connection"}
              style={
                dbConnected === false
                  ? {
                      background: "rgba(229, 107, 111, 0.12)",
                      borderColor: "rgba(229, 107, 111, 0.35)",
                      color: "#f6a6a9",
                    }
                  : undefined
              }
            >
              <span
                className="admin-status-dot"
                style={dbConnected === false ? { background: "#f6a6a9" } : undefined}
              />
              {dbConnected === false
                ? "Supabase Disconnected (Defaults)"
                : dbLabel || (diskWritable ? "Supabase Connected" : "Memory Fallback")}
            </span>
            <button
              type="button"
              className="admin-btn admin-btn-sm"
              onClick={refreshAll}
              disabled={refreshing}
            >
              <RefreshCw size={13} /> {refreshing ? "Syncing..." : "Sync"}
            </button>
          </div>
        </header>

        <main className="admin-content">
          {!diskWritable && (
            <div className="admin-alert admin-alert-warn" style={{ marginBottom: 0 }}>
              Supabase credentials are missing or unreachable ({dbLabel || "Supabase PostgreSQL"}). Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code> or Vercel Environment Variables.
            </div>
          )}

          {activeTab === "overview" && (
            <OverviewTab
              portfolio={portfolio}
              inquiries={inquiries}
              activity={activity}
              analytics={analytics}
              onNavigate={selectTab}
              onSelectInquiry={(id) => setSelectedInquiryId(id)}
              onResetAnalytics={handleResetAnalytics}
            />
          )}

          {activeTab === "cms" && (
            <CmsEditor
              key={`cms-${portfolio.updatedAt}`}
              portfolio={portfolio}
              saving={saving}
              onSave={handleSavePortfolio}
              onNotify={showToast}
            />
          )}

          {activeTab === "media" && (
            <MediaTab
              portfolio={portfolio}
              saving={saving}
              onSave={handleSavePortfolio}
              onNotify={showToast}
            />
          )}

          {activeTab === "inquiries" && (
            <InquiriesTab
              inquiries={inquiries}
              selectedId={selectedInquiryId}
              onSelectId={setSelectedInquiryId}
              onInquiriesChange={setInquiries}
              onNotify={showToast}
            />
          )}

          {activeTab === "case-studies" && (
            <CaseStudiesEditor
              key={`cases-${portfolio.updatedAt}`}
              items={portfolio.featuredWork}
              saving={saving}
              onSave={handleSavePortfolio}
            />
          )}

          {activeTab === "services" && (
            <ServicesEditor
              key={`services-${portfolio.updatedAt}`}
              items={portfolio.serviceAreas}
              saving={saving}
              onSave={handleSavePortfolio}
            />
          )}

          {activeTab === "experience" && (
            <ExperienceEditor
              key={`exp-${portfolio.updatedAt}`}
              experience={portfolio.experience}
              education={portfolio.educationDetails}
              saving={saving}
              onSave={handleSavePortfolio}
            />
          )}

          {activeTab === "skills" && (
            <SkillsEditor
              key={`skills-${portfolio.updatedAt}`}
              skillGroups={portfolio.skillGroups}
              saving={saving}
              onSave={handleSavePortfolio}
            />
          )}

          {activeTab === "achievements" && (
            <AchievementsEditor
              key={`ach-${portfolio.updatedAt}`}
              items={portfolio.achievements}
              saving={saving}
              onSave={handleSavePortfolio}
            />
          )}

          {activeTab === "seo" && (
            <SeoEditor
              key={`seo-${portfolio.updatedAt}`}
              seo={portfolio.seo}
              saving={saving}
              onSave={handleSavePortfolio}
            />
          )}

          {activeTab === "settings" && (
            <SettingsEditor
              key={`settings-${portfolio.updatedAt}`}
              portfolio={portfolio}
              saving={saving}
              onSave={handleSavePortfolio}
              onReset={handleResetPortfolio}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="admin-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} color="#79c49d" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
