"use client";

import {
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  FolderKanban,
  Inbox,
  Layers,
  MessageCircle,
  MessageSquarePlus,
  Sparkles,
} from "lucide-react";
import type {
  ActivityLogEntry,
  AnalyticsSummary,
  InquiryRecord,
  PortfolioData,
} from "@/lib/portfolio-types";

export type AdminTabId =
  | "overview"
  | "cms"
  | "media"
  | "inquiries"
  | "case-studies"
  | "services"
  | "experience"
  | "skills"
  | "achievements"
  | "seo"
  | "settings";

function formatRelativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function OverviewTab({
  portfolio,
  inquiries,
  activity,
  analytics,
  onNavigate,
  onSelectInquiry,
  onResetAnalytics,
}: {
  portfolio: PortfolioData;
  inquiries: InquiryRecord[];
  activity: ActivityLogEntry[];
  analytics: AnalyticsSummary;
  onNavigate: (tab: AdminTabId) => void;
  onSelectInquiry: (id: string) => void;
  onResetAnalytics?: () => void;
}) {
  const newCount = inquiries.filter((i) => i.status === "new").length;
  const inProgressCount = inquiries.filter((i) => i.status === "in_progress").length;
  const repliedCount = inquiries.filter((i) => i.status === "replied").length;
  const archivedCount = inquiries.filter((i) => i.status === "archived").length;

  const serviceCounts = inquiries.reduce<Record<string, number>>((acc, item) => {
    const key = item.service || "General Inquiry";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const topServices = Object.entries(serviceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxServiceCount = Math.max(1, ...topServices.map(([, count]) => count));

  const pipelineRows = [
    { label: "New Leads", count: newCount, tone: "#cbb99a" },
    { label: "In Progress", count: inProgressCount, tone: "#9ec5fe" },
    { label: "Replied / Quoted", count: repliedCount, tone: "#79c49d" },
    { label: "Archived", count: archivedCount, tone: "#7c828d" },
  ];
  const totalInquiries = Math.max(1, inquiries.length);
  const maxPageViews = Math.max(1, ...analytics.topPages.map((p) => p.views));

  return (
    <>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Real Page Views</span>
            <Eye size={16} />
          </div>
          <div className="admin-kpi-value">{analytics.totalPageviews}</div>
          <div className="admin-kpi-foot">
            {analytics.todayPageviews} views today
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>WhatsApp CTA Clicks</span>
            <MessageCircle size={16} />
          </div>
          <div className="admin-kpi-value">{analytics.whatsappClicks}</div>
          <div className="admin-kpi-foot">Tracked from live buttons</div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Client Inquiries</span>
            <Inbox size={16} />
          </div>
          <div className="admin-kpi-value">{inquiries.length}</div>
          <div className="admin-kpi-foot">
            {newCount > 0 ? `${newCount} awaiting response` : "No unread leads"}
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-top">
            <span>Active Services</span>
            <Layers size={16} />
          </div>
          <div className="admin-kpi-value">{portfolio.serviceAreas.length}</div>
          <div className="admin-kpi-foot">
            {portfolio.featuredWork.length} case studies · {portfolio.achievements.length} metrics
          </div>
        </div>
      </div>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-section-head">
            <div>
              <h3>Recent Project Inquiries</h3>
              <p className="admin-topbar-sub">
                Real submissions captured from Contact Form &amp; manual entries in Supabase
              </p>
            </div>
            <button
              type="button"
              className="admin-btn admin-btn-gold admin-btn-sm"
              onClick={() => onNavigate("inquiries")}
            >
              Open Inbox
            </button>
          </div>

          <div className="admin-list">
            {inquiries.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="admin-list-item is-clickable"
                onClick={() => {
                  onSelectInquiry(item.id);
                  onNavigate("inquiries");
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center", marginBottom: "6px" }}>
                  <strong style={{ fontSize: "14px" }}>{item.name}</strong>
                  <span className={`admin-badge admin-badge-${item.status}`}>
                    {item.status.replace("_", " ")}
                  </span>
                </div>
                <div style={{ fontSize: "12.5px", color: "var(--accent-champagne)", marginBottom: "4px" }}>
                  {item.service} {item.budget ? `· ${item.budget}` : ""}
                </div>
                <p style={{ margin: 0, fontSize: "12.5px", color: "var(--text-secondary)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {item.message}
                </p>
                <div style={{ marginTop: "8px", fontSize: "11px", color: "var(--text-muted)" }}>
                  {item.email} · {formatRelativeTime(item.createdAt)}
                </div>
              </div>
            ))}
            {inquiries.length === 0 && (
              <div className="admin-list-item" style={{ color: "var(--text-secondary)" }}>
                No real client inquiries recorded yet. When a visitor submits the Contact form (or you log a lead), it will appear here from Supabase.
              </div>
            )}
          </div>
        </section>

        <div style={{ display: "grid", gap: "18px" }}>
          <section className="admin-card">
            <div className="admin-section-head">
              <h3>Top Visited Pages</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  {analytics.totalPageviews} total
                </span>
                {onResetAnalytics && analytics.totalPageviews + analytics.whatsappClicks > 0 && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    onClick={onResetAnalytics}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: "grid", gap: "11px" }}>
              {analytics.topPages.map((row) => (
                <div key={row.path} className="admin-bar-row">
                  <div className="admin-bar-meta">
                    <span>{row.path}</span>
                    <strong style={{ color: "var(--accent-champagne)" }}>{row.views}</strong>
                  </div>
                  <div className="admin-bar-track">
                    <div
                      className="admin-bar-fill"
                      style={{ width: `${Math.round((row.views / maxPageViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
              {analytics.topPages.length === 0 && (
                <p style={{ margin: 0, fontSize: "13px", color: "var(--text-secondary)" }}>
                  Page view counts will appear here automatically as visitors browse your site.
                </p>
              )}
            </div>
          </section>

          <section className="admin-card">
            <div className="admin-section-head">
              <h3>Inquiry Pipeline</h3>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                {inquiries.length} total
              </span>
            </div>
            <div style={{ display: "grid", gap: "12px" }}>
              {pipelineRows.map((row) => (
                <div key={row.label} className="admin-bar-row">
                  <div className="admin-bar-meta">
                    <span>{row.label}</span>
                    <strong style={{ color: "var(--text-main)" }}>{row.count}</strong>
                  </div>
                  <div className="admin-bar-track">
                    <div
                      className="admin-bar-fill"
                      style={{
                        width: inquiries.length === 0 ? "0%" : `${Math.round((row.count / totalInquiries) * 100)}%`,
                        background: row.tone,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {topServices.length > 0 && (
            <section className="admin-card">
              <div className="admin-section-head">
                <h3>Service Demand</h3>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>By lead topic</span>
              </div>
              <div style={{ display: "grid", gap: "11px" }}>
                {topServices.map(([serviceName, count]) => (
                  <div key={serviceName} className="admin-bar-row">
                    <div className="admin-bar-meta">
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "82%" }}>
                        {serviceName}
                      </span>
                      <strong style={{ color: "var(--accent-champagne)" }}>{count}</strong>
                    </div>
                    <div className="admin-bar-track">
                      <div
                        className="admin-bar-fill"
                        style={{ width: `${Math.round((count / maxServiceCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-section-head">
            <h3>Recent Admin Activity</h3>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              {activity.length} logged
            </span>
          </div>
          <div className="admin-list">
            {activity.slice(0, 6).map((entry) => (
              <div key={entry.id} className="admin-list-item" style={{ padding: "11px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "12.5px" }}>
                  <span>
                    <strong style={{ color: "var(--accent-champagne)" }}>{entry.action}</strong>{" "}
                    · {entry.section}
                  </span>
                  <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </div>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--text-secondary)" }}>
                  {entry.detail}
                </p>
              </div>
            ))}
            {activity.length === 0 && (
              <div className="admin-list-item" style={{ color: "var(--text-secondary)" }}>
                No activity recorded yet. Changes saved in the dashboard will be audited here.
              </div>
            )}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-section-head">
            <h3>Quick Content Actions</h3>
            <Sparkles size={15} color="#cbb99a" />
          </div>
          <div className="admin-list">
            <button
              type="button"
              className="admin-list-item is-clickable"
              style={{ textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between" }}
              onClick={() => onNavigate("case-studies")}
            >
              <span>
                <strong style={{ display: "block", fontSize: "13.5px" }}>Edit Case Studies</strong>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Update TACoS, Organic SEO, and QA case highlights
                </span>
              </span>
              <FolderKanban size={16} color="#cbb99a" />
            </button>

            <button
              type="button"
              className="admin-list-item is-clickable"
              style={{ textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between" }}
              onClick={() => onNavigate("experience")}
            >
              <span>
                <strong style={{ display: "block", fontSize: "13.5px" }}>Update Experience &amp; Education</strong>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Sync timeline roles &amp; resume credentials
                </span>
              </span>
              <BriefcaseBusiness size={16} color="#cbb99a" />
            </button>

            <button
              type="button"
              className="admin-list-item is-clickable"
              style={{ textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between" }}
              onClick={() => onNavigate("inquiries")}
            >
              <span>
                <strong style={{ display: "block", fontSize: "13.5px" }}>Log Client Lead</strong>
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Record a real WhatsApp or LinkedIn inquiry in Supabase
                </span>
              </span>
              <MessageSquarePlus size={16} color="#cbb99a" />
            </button>

            <div className="admin-list-item" style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "12.5px", color: "var(--success)" }}>
              <CheckCircle2 size={16} />
              <span>
                All portfolio pages, Resume CV, and Contact details read directly from Supabase PostgreSQL.
              </span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
