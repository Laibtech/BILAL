"use client";

import { ChangeEvent, useEffect, useState } from "react";
import { Plus, Save, Trash2, Upload } from "lucide-react";
import type {
  CmsContent,
  PortfolioData,
  PracticePrinciple,
  WorkingProcessStep,
} from "@/lib/portfolio-types";

type SavePortfolioFn = (
  patch: Partial<PortfolioData>,
  section: string,
  detail: string,
) => Promise<void>;

type CmsSubTab = "hero" | "spotlights" | "about" | "process" | "brand-media";

const SUB_TABS: Array<{ id: CmsSubTab; label: string }> = [
  { id: "hero", label: "Hero & Stats" },
  { id: "spotlights", label: "Marketplaces & Spotlights" },
  { id: "about", label: "About & Bio" },
  { id: "process", label: "Process, Principles & Accordion" },
  { id: "brand-media", label: "CTA, Brand & Media" },
];

export function CmsEditor({
  portfolio,
  saving,
  onSave,
  onNotify,
}: {
  portfolio: PortfolioData;
  saving: boolean;
  onSave: SavePortfolioFn;
  onNotify: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<CmsSubTab>("hero");
  const [cms, setCms] = useState<CmsContent>(portfolio.cms);
  const [processSteps, setProcessSteps] = useState<WorkingProcessStep[]>(
    portfolio.workingProcess,
  );
  const [principles, setPrinciples] = useState<PracticePrinciple[]>(
    portfolio.practicePrinciples,
  );
  const [mediaImages, setMediaImages] = useState<Array<{ name: string; url: string }>>([]);
  const [uploadingTarget, setUploadingTarget] = useState<"hero" | "about" | "logo" | null>(
    null,
  );

  useEffect(() => {
    void fetch("/api/admin/media")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { images?: Array<{ name: string; url: string }> } | null) => {
        if (json?.images) setMediaImages(json.images);
      })
      .catch(() => {});
  }, []);

  async function handleUploadImage(
    e: ChangeEvent<HTMLInputElement>,
    target: "hero" | "about" | "logo",
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingTarget(target);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as { url?: string; name?: string; message?: string };
      if (!res.ok || !json.url) {
        onNotify(json.message || "Image upload failed.");
        return;
      }
      setMediaImages((prev) => [{ name: json.name || "uploaded", url: json.url! }, ...prev]);
      if (target === "logo") {
        setCms((prev) => ({
          ...prev,
          brand: { ...prev.brand, logoUrl: json.url! },
        }));
      } else {
        setCms((prev) => ({
          ...prev,
          media: {
            ...prev.media,
            [target === "hero" ? "heroPortraitUrl" : "aboutPortraitUrl"]: json.url!,
          },
        }));
      }
      onNotify("Image uploaded — click 'Publish All CMS Changes' to apply live");
    } finally {
      setUploadingTarget(null);
      e.target.value = "";
    }
  }

  function handleSaveAll() {
    void onSave(
      {
        cms,
        workingProcess: processSteps,
        practicePrinciples: principles,
      },
      "Site CMS",
      "Published CMS content updates across website sections",
    );
  }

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
          <h3 style={{ margin: 0, fontSize: "16px" }}>Full-Site Content Manager (CMS)</h3>
          <p className="admin-topbar-sub">
            Edit every headline, paragraph, badge, stat, spotlight, process step, and portrait live in Supabase
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={saving}
          onClick={handleSaveAll}
        >
          <Save size={14} /> {saving ? "Publishing..." : "Publish All CMS Changes"}
        </button>
      </div>

      <div className="admin-card" style={{ padding: "12px 16px" }}>
        <div className="admin-pill-row">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-filter-pill${subTab === t.id ? " is-active" : ""}`}
              onClick={() => setSubTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUBTAB 1: HERO & STATS */}
      {subTab === "hero" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Hero Banner Copy &amp; Buttons</h3>
            </div>
            <div className="admin-field">
              <label>Hero Eyebrow</label>
              <input
                className="admin-input"
                value={cms.hero.eyebrow}
                onChange={(e) =>
                  setCms({ ...cms, hero: { ...cms.hero, eyebrow: e.target.value } })
                }
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Headline Line 1</label>
                <input
                  className="admin-input"
                  value={cms.hero.headlineLine1}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, headlineLine1: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Headline Line 2</label>
                <input
                  className="admin-input"
                  value={cms.hero.headlineLine2}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, headlineLine2: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Headline Line 3</label>
                <input
                  className="admin-input"
                  value={cms.hero.headlineLine3}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, headlineLine3: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Availability Pill (Prefix / Title)</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                  <input
                    className="admin-input"
                    value={cms.hero.availabilityPrefix}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        hero: { ...cms.hero, availabilityPrefix: e.target.value },
                      })
                    }
                  />
                  <input
                    className="admin-input"
                    value={cms.hero.availabilityTitle}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        hero: { ...cms.hero, availabilityTitle: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>
            <div className="admin-field">
              <label>Hero Intro Paragraph</label>
              <textarea
                className="admin-textarea"
                value={cms.hero.intro}
                onChange={(e) =>
                  setCms({ ...cms, hero: { ...cms.hero, intro: e.target.value } })
                }
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Primary Button Label</label>
                <input
                  className="admin-input"
                  value={cms.hero.primaryCtaLabel}
                  onChange={(e) =>
                    setCms({ ...cms, hero: { ...cms.hero, primaryCtaLabel: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Secondary Button Label</label>
                <input
                  className="admin-input"
                  value={cms.hero.secondaryCtaLabel}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      hero: { ...cms.hero, secondaryCtaLabel: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Hero Floating Badges ({cms.hero.badges.length})</h3>
            </div>
            <div className="admin-form-grid">
              {cms.hero.badges.map((badge, idx) => (
                <div key={idx} className="admin-list-item" style={{ display: "grid", gap: "8px" }}>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Badge {idx + 1} Title</label>
                    <input
                      className="admin-input"
                      value={badge.title}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          hero: {
                            ...cms.hero,
                            badges: cms.hero.badges.map((b, i) =>
                              i === idx ? { ...b, title: e.target.value } : b,
                            ),
                          },
                        })
                      }
                    />
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Subtitle</label>
                    <input
                      className="admin-input"
                      value={badge.subtitle}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          hero: {
                            ...cms.hero,
                            badges: cms.hero.badges.map((b, i) =>
                              i === idx ? { ...b, subtitle: e.target.value } : b,
                            ),
                          },
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Hero Statistics Bar (4 Counters)</h3>
            </div>
            <div className="admin-form-grid">
              {cms.hero.stats.map((stat, idx) => (
                <div key={stat.id} className="admin-list-item" style={{ display: "grid", gap: "8px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 80px", gap: "8px" }}>
                    <div className="admin-field" style={{ marginBottom: 0 }}>
                      <label>Number</label>
                      <input
                        type="number"
                        className="admin-input"
                        value={stat.num}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            hero: {
                              ...cms.hero,
                              stats: cms.hero.stats.map((s, i) =>
                                i === idx ? { ...s, num: Number(e.target.value || 0) } : s,
                              ),
                            },
                          })
                        }
                      />
                    </div>
                    <div className="admin-field" style={{ marginBottom: 0 }}>
                      <label>Suffix</label>
                      <input
                        className="admin-input"
                        value={stat.suffix}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            hero: {
                              ...cms.hero,
                              stats: cms.hero.stats.map((s, i) =>
                                i === idx ? { ...s, suffix: e.target.value } : s,
                              ),
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Stat Label</label>
                    <input
                      className="admin-input"
                      value={stat.label}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          hero: {
                            ...cms.hero,
                            stats: cms.hero.stats.map((s, i) =>
                              i === idx ? { ...s, label: e.target.value } : s,
                            ),
                          },
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: MARKETPLACES & SPOTLIGHTS */}
      {subTab === "spotlights" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Marketplace Expertise Cards ({cms.marketplaces.length})</h3>
            </div>
            <div style={{ display: "grid", gap: "14px" }}>
              {cms.marketplaces.map((card, idx) => (
                <div key={idx} className="admin-list-item" style={{ display: "grid", gap: "10px" }}>
                  <div className="admin-form-grid">
                    <div className="admin-field" style={{ marginBottom: 0 }}>
                      <label>Title</label>
                      <input
                        className="admin-input"
                        value={card.title}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            marketplaces: cms.marketplaces.map((m, i) =>
                              i === idx ? { ...m, title: e.target.value } : m,
                            ),
                          })
                        }
                      />
                    </div>
                    <div className="admin-field" style={{ marginBottom: 0 }}>
                      <label>Tag</label>
                      <input
                        className="admin-input"
                        value={card.tag}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            marketplaces: cms.marketplaces.map((m, i) =>
                              i === idx ? { ...m, tag: e.target.value } : m,
                            ),
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Description</label>
                    <textarea
                      className="admin-textarea"
                      style={{ minHeight: "68px" }}
                      value={card.description}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          marketplaces: cms.marketplaces.map((m, i) =>
                            i === idx ? { ...m, description: e.target.value } : m,
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="admin-field" style={{ marginBottom: 0 }}>
                    <label>Pills (comma-separated)</label>
                    <input
                      className="admin-input"
                      value={card.pills.join(", ")}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          marketplaces: cms.marketplaces.map((m, i) =>
                            i === idx
                              ? {
                                  ...m,
                                  pills: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : m,
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Noon Marketplace Spotlight</h3>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Title</label>
                <input
                  className="admin-input"
                  value={cms.noonSpotlight.title}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      noonSpotlight: { ...cms.noonSpotlight, title: e.target.value },
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Title Highlight</label>
                <input
                  className="admin-input"
                  value={cms.noonSpotlight.titleHighlight}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      noonSpotlight: {
                        ...cms.noonSpotlight,
                        titleHighlight: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
            <div className="admin-field">
              <label>Description</label>
              <textarea
                className="admin-textarea"
                value={cms.noonSpotlight.description}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    noonSpotlight: { ...cms.noonSpotlight, description: e.target.value },
                  })
                }
              />
            </div>
            <div style={{ display: "grid", gap: "10px" }}>
              {cms.noonSpotlight.highlights.map((row, idx) => (
                <div key={idx} className="admin-form-grid">
                  <input
                    className="admin-input"
                    value={row.title}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        noonSpotlight: {
                          ...cms.noonSpotlight,
                          highlights: cms.noonSpotlight.highlights.map((h, i) =>
                            i === idx ? { ...h, title: e.target.value } : h,
                          ),
                        },
                      })
                    }
                  />
                  <input
                    className="admin-input"
                    value={row.description}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        noonSpotlight: {
                          ...cms.noonSpotlight,
                          highlights: cms.noonSpotlight.highlights.map((h, i) =>
                            i === idx ? { ...h, description: e.target.value } : h,
                          ),
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Software QA Current Role Spotlight</h3>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Role Title</label>
                <input
                  className="admin-input"
                  value={cms.qaSpotlight.roleTitle}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      qaSpotlight: { ...cms.qaSpotlight, roleTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Dates &amp; Track</label>
                <input
                  className="admin-input"
                  value={cms.qaSpotlight.roleMeta}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      qaSpotlight: { ...cms.qaSpotlight, roleMeta: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>QA Role Description</label>
              <textarea
                className="admin-textarea"
                value={cms.qaSpotlight.description}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    qaSpotlight: { ...cms.qaSpotlight, description: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: ABOUT & BIO */}
      {subTab === "about" && (
        <div className="admin-card" style={{ display: "grid", gap: "14px" }}>
          <div className="admin-section-head" style={{ marginBottom: 0 }}>
            <h3>About Section (Home &amp; /about Page)</h3>
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Home About Summary</label>
            <textarea
              className="admin-textarea"
              value={cms.aboutContent.homeSummary}
              onChange={(e) =>
                setCms({
                  ...cms,
                  aboutContent: { ...cms.aboutContent, homeSummary: e.target.value },
                })
              }
            />
          </div>
          <div className="admin-form-grid">
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>/about Headline Line 1</label>
              <input
                className="admin-input"
                value={cms.aboutContent.pageTitle}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    aboutContent: { ...cms.aboutContent, pageTitle: e.target.value },
                  })
                }
              />
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>/about Headline Highlight</label>
              <input
                className="admin-input"
                value={cms.aboutContent.pageTitleHighlight}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    aboutContent: {
                      ...cms.aboutContent,
                      pageTitleHighlight: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Bio Intro Lede</label>
            <textarea
              className="admin-textarea"
              style={{ minHeight: "68px" }}
              value={cms.aboutContent.bioLede}
              onChange={(e) =>
                setCms({
                  ...cms,
                  aboutContent: { ...cms.aboutContent, bioLede: e.target.value },
                })
              }
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Bio Paragraph 1</label>
            <textarea
              className="admin-textarea"
              value={cms.aboutContent.bioParagraph1}
              onChange={(e) =>
                setCms({
                  ...cms,
                  aboutContent: { ...cms.aboutContent, bioParagraph1: e.target.value },
                })
              }
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Bio Paragraph 2</label>
            <textarea
              className="admin-textarea"
              value={cms.aboutContent.bioParagraph2}
              onChange={(e) =>
                setCms({
                  ...cms,
                  aboutContent: { ...cms.aboutContent, bioParagraph2: e.target.value },
                })
              }
            />
          </div>
          <div className="admin-form-grid">
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Expertise Tags (comma-separated)</label>
              <input
                className="admin-input"
                value={cms.aboutContent.expertiseTags.join(", ")}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    aboutContent: {
                      ...cms.aboutContent,
                      expertiseTags: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Markets Served (comma-separated)</label>
              <input
                className="admin-input"
                value={cms.aboutContent.markets.join(", ")}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    aboutContent: {
                      ...cms.aboutContent,
                      markets: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: PROCESS, PRINCIPLES & ACCORDION */}
      {subTab === "process" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div className="admin-card">
            <div className="admin-section-head">
              <h3>5-Step Work Process</h3>
              <button
                type="button"
                className="admin-btn admin-btn-sm"
                onClick={() =>
                  setProcessSteps((prev) => [
                    ...prev,
                    {
                      number: String(prev.length + 1).padStart(2, "0"),
                      title: "New Step",
                      text: "Describe this phase.",
                    },
                  ])
                }
              >
                <Plus size={13} /> Add Step
              </button>
            </div>
            <div style={{ display: "grid", gap: "10px" }}>
              {processSteps.map((step, idx) => (
                <div key={idx} className="admin-list-item" style={{ display: "grid", gap: "8px" }}>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      className="admin-input"
                      style={{ width: "74px" }}
                      value={step.number}
                      onChange={(e) =>
                        setProcessSteps((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, number: e.target.value } : s,
                          ),
                        )
                      }
                    />
                    <input
                      className="admin-input"
                      value={step.title}
                      onChange={(e) =>
                        setProcessSteps((prev) =>
                          prev.map((s, i) =>
                            i === idx ? { ...s, title: e.target.value } : s,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger admin-btn-sm"
                      disabled={processSteps.length <= 1}
                      onClick={() =>
                        setProcessSteps((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  <input
                    className="admin-input"
                    value={step.text}
                    onChange={(e) =>
                      setProcessSteps((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, text: e.target.value } : s)),
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Why Work With Bilal (Principles)</h3>
            </div>
            <div style={{ display: "grid", gap: "10px" }}>
              {principles.map((p, idx) => (
                <div key={idx} className="admin-list-item" style={{ display: "grid", gap: "8px" }}>
                  <div className="admin-form-grid">
                    <input
                      className="admin-input"
                      value={p.number}
                      onChange={(e) =>
                        setPrinciples((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, number: e.target.value } : x,
                          ),
                        )
                      }
                    />
                    <input
                      className="admin-input"
                      value={p.title}
                      onChange={(e) =>
                        setPrinciples((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)),
                        )
                      }
                    />
                  </div>
                  <textarea
                    className="admin-textarea"
                    style={{ minHeight: "60px" }}
                    value={p.detail}
                    onChange={(e) =>
                      setPrinciples((prev) =>
                        prev.map((x, i) =>
                          i === idx ? { ...x, detail: e.target.value } : x,
                        ),
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>90-Day Engagement Accordion</h3>
            </div>
            <div style={{ display: "grid", gap: "10px" }}>
              {cms.engagementAccordion.map((item, idx) => (
                <div key={idx} className="admin-list-item" style={{ display: "grid", gap: "8px" }}>
                  <div className="admin-form-grid">
                    <input
                      className="admin-input"
                      value={item.code}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          engagementAccordion: cms.engagementAccordion.map((a, i) =>
                            i === idx ? { ...a, code: e.target.value } : a,
                          ),
                        })
                      }
                    />
                    <input
                      className="admin-input"
                      value={item.title}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          engagementAccordion: cms.engagementAccordion.map((a, i) =>
                            i === idx ? { ...a, title: e.target.value } : a,
                          ),
                        })
                      }
                    />
                  </div>
                  <textarea
                    className="admin-textarea"
                    style={{ minHeight: "64px" }}
                    value={item.body}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        engagementAccordion: cms.engagementAccordion.map((a, i) =>
                          i === idx ? { ...a, body: e.target.value } : a,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: CTA, BRAND & MEDIA */}
      {subTab === "brand-media" && (
        <div style={{ display: "grid", gap: "16px" }}>
          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Portrait &amp; Media Manager</h3>
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Upload new PNG/JPG/WEBP or pick from existing images
              </span>
            </div>

            <div className="admin-form-grid">
              {(["hero", "about"] as const).map((slot) => {
                const currentUrl =
                  slot === "hero"
                    ? cms.media.heroPortraitUrl
                    : cms.media.aboutPortraitUrl;
                return (
                  <div key={slot} className="admin-list-item" style={{ display: "grid", gap: "10px" }}>
                    <strong style={{ fontSize: "13px", textTransform: "uppercase", color: "var(--accent-champagne)" }}>
                      {slot === "hero" ? "Hero Portrait Image" : "About Section Portrait Image"}
                    </strong>
                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentUrl}
                        alt={`${slot} preview`}
                        style={{
                          width: "64px",
                          height: "64px",
                          objectFit: "cover",
                          borderRadius: "6px",
                          border: "1px solid var(--border)",
                          background: "#141820",
                        }}
                      />
                      <div style={{ flex: 1, display: "grid", gap: "6px" }}>
                        <input
                          className="admin-input"
                          value={currentUrl}
                          onChange={(e) =>
                            setCms({
                              ...cms,
                              media: {
                                ...cms.media,
                                [slot === "hero" ? "heroPortraitUrl" : "aboutPortraitUrl"]:
                                  e.target.value,
                              },
                            })
                          }
                        />
                        <label className="admin-btn admin-btn-gold admin-btn-sm" style={{ width: "fit-content" }}>
                          <Upload size={13} />
                          {uploadingTarget === slot ? "Uploading..." : "Upload Image"}
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp"
                            hidden
                            onChange={(e) => handleUploadImage(e, slot)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {mediaImages.length > 0 && (
              <div style={{ marginTop: "14px" }}>
                <small style={{ display: "block", color: "var(--text-secondary)", marginBottom: "8px" }}>
                  Available Library Images (click to assign to Hero):
                </small>
                <div className="admin-pill-row">
                  {mediaImages.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      className={`admin-filter-pill${cms.media.heroPortraitUrl === img.url ? " is-active" : ""}`}
                      onClick={() =>
                        setCms({
                          ...cms,
                          media: { ...cms.media, heroPortraitUrl: img.url },
                        })
                      }
                    >
                      {img.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="admin-card">
            <div className="admin-section-head">
              <h3>Final CTA, Navbar Logo, Wordmark &amp; Footer</h3>
            </div>
            <div className="admin-list-item" style={{ marginBottom: "14px", display: "grid", gap: "10px" }}>
              <strong style={{ fontSize: "12.5px", textTransform: "uppercase", color: "var(--accent-champagne)" }}>
                Navbar Brand Logo (Optional custom image — uses built-in AB emblem when empty)
              </strong>
              <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                <div
                  style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "7px",
                    border: "1px solid rgba(203,185,154,0.45)",
                    background: "#171b23",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    flexShrink: 0,
                  }}
                >
                  {cms.brand.logoUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={cms.brand.logoUrl}
                      alt="Navbar logo preview"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  ) : (
                    <span style={{ color: "#cbb99a", fontWeight: 700, fontSize: "14px" }}>AB</span>
                  )}
                </div>
                <input
                  className="admin-input"
                  style={{ flex: 1, minWidth: "200px" }}
                  placeholder="Leave blank for built-in monogram, or paste/upload image URL"
                  value={cms.brand.logoUrl || ""}
                  onChange={(e) =>
                    setCms({ ...cms, brand: { ...cms.brand, logoUrl: e.target.value } })
                  }
                />
                <label className="admin-btn admin-btn-gold admin-btn-sm">
                  <Upload size={13} />
                  {uploadingTarget === "logo" ? "Uploading..." : "Upload Logo"}
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp"
                    hidden
                    onChange={(e) => handleUploadImage(e, "logo")}
                  />
                </label>
                {cms.brand.logoUrl && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-sm"
                    onClick={() =>
                      setCms({ ...cms, brand: { ...cms.brand, logoUrl: "" } })
                    }
                  >
                    Use Default AB Logo
                  </button>
                )}
              </div>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Navbar Brand Wordmark</label>
                <input
                  className="admin-input"
                  value={cms.brand.wordmark}
                  onChange={(e) =>
                    setCms({ ...cms, brand: { ...cms.brand, wordmark: e.target.value } })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Footer Copyright Text</label>
                <input
                  className="admin-input"
                  value={cms.brand.footerCopyright}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      brand: { ...cms.brand, footerCopyright: e.target.value },
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Final CTA Headline</label>
                <input
                  className="admin-input"
                  value={cms.finalCta.headline}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      finalCta: { ...cms.finalCta, headline: e.target.value },
                    })
                  }
                />
              </div>
              <div className="admin-field">
                <label>Final CTA WhatsApp Button</label>
                <input
                  className="admin-input"
                  value={cms.finalCta.ctaLabel}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      finalCta: { ...cms.finalCta, ctaLabel: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div className="admin-field">
              <label>Final CTA Description</label>
              <textarea
                className="admin-textarea"
                style={{ minHeight: "64px" }}
                value={cms.finalCta.description}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    finalCta: { ...cms.finalCta, description: e.target.value },
                  })
                }
              />
            </div>
            <div className="admin-form-grid">
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Contact Card Heading</label>
                <input
                  className="admin-input"
                  value={cms.finalCta.contactTitle}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      finalCta: { ...cms.finalCta, contactTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Contact Card Subtitle</label>
                <input
                  className="admin-input"
                  value={cms.finalCta.contactSubtitle}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      finalCta: { ...cms.finalCta, contactSubtitle: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
