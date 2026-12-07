"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Plus,
  Save,
  Search,
  X,
} from "lucide-react";
import type {
  PageSeoOverride,
  PortfolioData,
  SeoSettings,
} from "@/lib/portfolio-types";

type SavePortfolioFn = (
  patch: Partial<PortfolioData>,
  section: string,
  detail: string,
) => Promise<void>;

function lengthBadge(len: number, min: number, max: number) {
  if (len === 0) return { color: "#f6a6a9", label: `${len} chars (missing)` };
  if (len < min) return { color: "#cbb99a", label: `${len} chars (short)` };
  if (len > max) return { color: "#f6a6a9", label: `${len} chars (too long)` };
  return { color: "#79c49d", label: `${len} chars (optimal)` };
}

export function SeoEditor({
  seo,
  saving,
  onSave,
}: {
  seo: SeoSettings;
  saving: boolean;
  onSave: SavePortfolioFn;
}) {
  const [draft, setDraft] = useState<SeoSettings>(seo);
  const [newKeyword, setNewKeyword] = useState("");
  const [selectedPath, setSelectedPath] = useState<string>(
    seo.pages[0]?.path || "/",
  );

  const activePage =
    draft.pages.find((p) => p.path === selectedPath) ?? draft.pages[0];

  function addKeyword() {
    const k = newKeyword.trim();
    if (!k) return;
    if (draft.keywords.some((existing) => existing.toLowerCase() === k.toLowerCase())) {
      setNewKeyword("");
      return;
    }
    setDraft((prev) => ({ ...prev, keywords: [...prev.keywords, k] }));
    setNewKeyword("");
  }

  function removeKeyword(idx: number) {
    setDraft((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((_, i) => i !== idx),
    }));
  }

  function updatePageField<K extends keyof PageSeoOverride>(
    path: string,
    key: K,
    value: PageSeoOverride[K],
  ) {
    setDraft((prev) => ({
      ...prev,
      pages: prev.pages.map((p) => (p.path === path ? { ...p, [key]: value } : p)),
    }));
  }

  const checks = [
    {
      label: "HTTPS Canonical Base URL",
      ok: draft.siteUrl.startsWith("https://"),
    },
    {
      label: "Global Title Length (30–65 chars)",
      ok: draft.defaultTitle.length >= 30 && draft.defaultTitle.length <= 65,
    },
    {
      label: "Meta Description (110–160 chars)",
      ok:
        draft.defaultDescription.length >= 110 &&
        draft.defaultDescription.length <= 165,
    },
    {
      label: "Keywords Configured (5+)",
      ok: draft.keywords.length >= 5,
    },
    {
      label: "OpenGraph Social Tags Ready",
      ok: Boolean(draft.ogTitle.trim() && draft.ogDescription.trim()),
    },
    {
      label: "Search Engine Indexing Enabled",
      ok: draft.allowIndexing,
    },
  ];
  const passedCount = checks.filter((c) => c.ok).length;

  const previewTitle =
    activePage?.path === "/"
      ? activePage.title || draft.defaultTitle
      : (draft.titleTemplate || "%s").replace(
          "%s",
          activePage?.title || draft.siteName,
        );
  const previewDesc = activePage?.description || draft.defaultDescription;
  const cleanBase = draft.siteUrl.replace(/\/+$/, "");
  const previewUrl =
    activePage?.path === "/" ? cleanBase : `${cleanBase}${activePage?.path || ""}`;

  const titleStat = lengthBadge(previewTitle.length, 30, 65);
  const descStat = lengthBadge(previewDesc.length, 110, 160);

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div
        className="admin-card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>
            Search Engine Optimization (SEO)
          </h3>
          <p className="admin-topbar-sub">
            Manage metadata, OpenGraph cards, sitemap, robots.txt, and search verification in Supabase
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <a
            className="admin-btn admin-btn-sm"
            href="/sitemap.xml"
            target="_blank"
            rel="noreferrer"
          >
            sitemap.xml <ExternalLink size={12} />
          </a>
          <a
            className="admin-btn admin-btn-sm"
            href="/robots.txt"
            target="_blank"
            rel="noreferrer"
          >
            robots.txt <ExternalLink size={12} />
          </a>
          <a
            className="admin-btn admin-btn-sm"
            href="/opengraph-image"
            target="_blank"
            rel="noreferrer"
          >
            OG Card <ExternalLink size={12} />
          </a>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            disabled={saving}
            onClick={() =>
              onSave(
                { seo: draft },
                "SEO Settings",
                `Updated global & per-page SEO metadata (${passedCount}/${checks.length} checks passed)`,
              )
            }
          >
            <Save size={14} /> {saving ? "Saving..." : "Save SEO Settings"}
          </button>
        </div>
      </div>

      {/* Health Audit & Live SERP Preview */}
      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-section-head">
            <h3>
              <Search
                size={15}
                style={{ display: "inline", marginRight: "8px", verticalAlign: "-2px" }}
              />
              Live Google Search Preview
            </h3>
            <span style={{ fontSize: "12px", color: "var(--accent-champagne)" }}>
              {activePage?.label || "Home"} ({activePage?.path || "/"})
            </span>
          </div>

          <div
            style={{
              padding: "18px",
              borderRadius: "8px",
              background: "#12161d",
              border: "1px solid var(--border)",
              display: "grid",
              gap: "6px",
            }}
          >
            <div style={{ fontSize: "12px", color: "#9aa0a6" }}>{previewUrl}</div>
            <div
              style={{
                fontSize: "19px",
                fontWeight: 500,
                color: "#8ab4f8",
                lineHeight: 1.3,
              }}
            >
              {previewTitle}
            </div>
            <div style={{ fontSize: "13px", color: "#bdc1c6", lineHeight: 1.55 }}>
              {previewDesc}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: "16px",
              marginTop: "12px",
              fontSize: "12px",
              flexWrap: "wrap",
            }}
          >
            <span>
              Title: <strong style={{ color: titleStat.color }}>{titleStat.label}</strong>
            </span>
            <span>
              Description:{" "}
              <strong style={{ color: descStat.color }}>{descStat.label}</strong>
            </span>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-section-head">
            <h3>
              <Globe2
                size={15}
                style={{ display: "inline", marginRight: "8px", verticalAlign: "-2px" }}
              />
              Technical SEO Audit
            </h3>
            <span
              className="admin-badge"
              style={{
                background: "rgba(121, 196, 157, 0.14)",
                borderColor: "rgba(121, 196, 157, 0.35)",
                color: "var(--success)",
              }}
            >
              {passedCount}/{checks.length} Passed
            </span>
          </div>
          <div className="admin-list" style={{ gap: "8px" }}>
            {checks.map((chk) => (
              <div
                key={chk.label}
                className="admin-list-item"
                style={{
                  padding: "9px 12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "12.5px",
                }}
              >
                <span>{chk.label}</span>
                {chk.ok ? (
                  <CheckCircle2 size={15} color="#79c49d" />
                ) : (
                  <AlertCircle size={15} color="#cbb99a" />
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Global Metadata & Verification */}
      <section className="admin-card" style={{ display: "grid", gap: "14px" }}>
        <div className="admin-section-head" style={{ marginBottom: 0 }}>
          <h3>Global Metadata, OpenGraph &amp; Verification</h3>
        </div>

        <div className="admin-form-grid">
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Canonical Site URL</label>
            <input
              className="admin-input"
              value={draft.siteUrl}
              onChange={(e) => setDraft({ ...draft, siteUrl: e.target.value })}
              placeholder="https://abdulraufbilal.com"
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Site Name</label>
            <input
              className="admin-input"
              value={draft.siteName}
              onChange={(e) => setDraft({ ...draft, siteName: e.target.value })}
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Default Meta Title</label>
            <input
              className="admin-input"
              value={draft.defaultTitle}
              onChange={(e) => setDraft({ ...draft, defaultTitle: e.target.value })}
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Title Template (%s replaced by page title)</label>
            <input
              className="admin-input"
              value={draft.titleTemplate}
              onChange={(e) => setDraft({ ...draft, titleTemplate: e.target.value })}
            />
          </div>
        </div>

        <div className="admin-field" style={{ marginBottom: 0 }}>
          <label>
            Default Meta Description ({draft.defaultDescription.length} chars)
          </label>
          <textarea
            className="admin-textarea"
            style={{ minHeight: "74px" }}
            value={draft.defaultDescription}
            onChange={(e) =>
              setDraft({ ...draft, defaultDescription: e.target.value })
            }
          />
        </div>

        <div className="admin-form-grid">
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>OpenGraph / Social Share Title</label>
            <input
              className="admin-input"
              value={draft.ogTitle}
              onChange={(e) => setDraft({ ...draft, ogTitle: e.target.value })}
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Twitter / X Handle (optional)</label>
            <input
              className="admin-input"
              value={draft.twitterHandle}
              onChange={(e) =>
                setDraft({ ...draft, twitterHandle: e.target.value })
              }
              placeholder="@handle"
            />
          </div>
        </div>

        <div className="admin-field" style={{ marginBottom: 0 }}>
          <label>OpenGraph Description</label>
          <textarea
            className="admin-textarea"
            style={{ minHeight: "68px" }}
            value={draft.ogDescription}
            onChange={(e) => setDraft({ ...draft, ogDescription: e.target.value })}
          />
        </div>

        <div className="admin-form-grid">
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Google Search Console Verification Code</label>
            <input
              className="admin-input"
              value={draft.googleSiteVerification}
              onChange={(e) =>
                setDraft({ ...draft, googleSiteVerification: e.target.value })
              }
              placeholder="Paste verification token from Google Search Console"
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Bing Webmaster Verification Code</label>
            <input
              className="admin-input"
              value={draft.bingSiteVerification}
              onChange={(e) =>
                setDraft({ ...draft, bingSiteVerification: e.target.value })
              }
              placeholder="Optional msvalidate.01 token"
            />
          </div>
        </div>

        <div>
          <label
            style={{
              display: "block",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              color: "var(--text-secondary)",
              marginBottom: "8px",
            }}
          >
            Target SEO Keywords ({draft.keywords.length})
          </label>
          <div className="admin-pill-row" style={{ marginBottom: "10px" }}>
            {draft.keywords.map((kw, idx) => (
              <span key={`${kw}-${idx}`} className="admin-chip">
                {kw}
                <button
                  type="button"
                  aria-label={`Remove ${kw}`}
                  onClick={() => removeKeyword(idx)}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: "8px", maxWidth: "440px" }}>
            <input
              className="admin-input"
              placeholder="Add keyword phrase..."
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addKeyword();
                }
              }}
            />
            <button
              type="button"
              className="admin-btn admin-btn-gold"
              onClick={addKeyword}
            >
              <Plus size={14} /> Add
            </button>
          </div>
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
            fontSize: "13px",
            color: "var(--text-main)",
          }}
        >
          <input
            type="checkbox"
            checked={draft.allowIndexing}
            onChange={(e) =>
              setDraft({ ...draft, allowIndexing: e.target.checked })
            }
          />
          Allow search engines to index public pages (controls robots.txt &amp; meta robots)
        </label>
      </section>

      {/* Per-Page Metadata Overrides */}
      <section className="admin-card" style={{ display: "grid", gap: "14px" }}>
        <div className="admin-section-head" style={{ marginBottom: 0 }}>
          <h3>Per-Page Metadata &amp; Sitemap Control</h3>
          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
            Select a route to customize its title &amp; description
          </span>
        </div>

        <div className="admin-pill-row">
          {draft.pages.map((p) => (
            <button
              key={p.path}
              type="button"
              className={`admin-filter-pill${selectedPath === p.path ? " is-active" : ""}`}
              onClick={() => setSelectedPath(p.path)}
            >
              {p.label} ({p.path})
            </button>
          ))}
        </div>

        {activePage && (
          <div className="admin-list-item" style={{ display: "grid", gap: "12px" }}>
            <div className="admin-form-grid">
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Page Title ({activePage.path})</label>
                <input
                  className="admin-input"
                  value={activePage.title}
                  onChange={(e) =>
                    updatePageField(activePage.path, "title", e.target.value)
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Page Keywords (comma-separated)</label>
                <input
                  className="admin-input"
                  value={activePage.keywords}
                  onChange={(e) =>
                    updatePageField(activePage.path, "keywords", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>
                Page Meta Description ({activePage.description.length} chars)
              </label>
              <textarea
                className="admin-textarea"
                style={{ minHeight: "70px" }}
                value={activePage.description}
                onChange={(e) =>
                  updatePageField(activePage.path, "description", e.target.value)
                }
              />
            </div>

            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              <input
                type="checkbox"
                checked={activePage.noIndex}
                onChange={(e) =>
                  updatePageField(activePage.path, "noIndex", e.target.checked)
                }
              />
              Exclude this page from search indexing (`noindex` + omit from sitemap.xml)
            </label>
          </div>
        )}
      </section>
    </div>
  );
}
