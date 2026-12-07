"use client";

import { FormEvent, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  KeyRound,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type {
  AchievementItem,
  ContactDetails,
  EducationDetails,
  ExperienceItem,
  FeaturedPreviewType,
  FeaturedProject,
  PortfolioData,
  ProfileSettings,
  ServiceAreaItem,
  SkillGroups,
} from "@/lib/portfolio-types";

type SavePortfolioFn = (
  patch: Partial<PortfolioData>,
  section: string,
  detail: string,
) => Promise<void>;

/* 1. CASE STUDIES EDITOR */
export function CaseStudiesEditor({
  items,
  saving,
  onSave,
}: {
  items: FeaturedProject[];
  saving: boolean;
  onSave: SavePortfolioFn;
}) {
  const [draft, setDraft] = useState<FeaturedProject[]>(items);

  function updateField<K extends keyof FeaturedProject>(
    index: number,
    key: K,
    value: FeaturedProject[K],
  ) {
    setDraft((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)),
    );
  }

  function addCaseStudy() {
    const nextNum = String(draft.length + 1).padStart(2, "0");
    setDraft((prev) => [
      ...prev,
      {
        id: `case-${Date.now().toString(36)}`,
        number: nextNum,
        category: "AMAZON ADVERTISING",
        title: "New Case Study",
        summary: "Describe the challenge, execution approach, and measurable result.",
        metricLabel: "PRIMARY OUTCOME",
        metricValue: "+35% Growth",
        highlights: ["Key execution highlight 1", "Key execution highlight 2"],
        tools: ["Seller Central", "Helium 10"],
        previewType: "tacos",
      },
    ]);
  }

  function removeCaseStudy(index: number) {
    setDraft((prev) => prev.filter((_, idx) => idx !== index));
  }

  function moveItem(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= draft.length) return;
    const copy = [...draft];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setDraft(copy);
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>Featured Case Studies ({draft.length})</h3>
          <p className="admin-topbar-sub">
            Displayed in the Selected Work section on the homepage.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="admin-btn" onClick={addCaseStudy}>
            <Plus size={14} /> Add Case Study
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            disabled={saving}
            onClick={() =>
              onSave(
                { featuredWork: draft },
                "Case Studies",
                `Saved ${draft.length} featured case studies`,
              )
            }
          >
            <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {draft.map((item, index) => (
        <div key={item.id} className="admin-card">
          <div className="admin-section-head">
            <h3>
              #{item.number} · {item.title || "Untitled Case Study"}
            </h3>
            <div style={{ display: "flex", gap: "6px" }}>
              <button
                type="button"
                className="admin-btn admin-btn-sm"
                onClick={() => moveItem(index, -1)}
                disabled={index === 0}
                aria-label="Move up"
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-sm"
                onClick={() => moveItem(index, 1)}
                disabled={index === draft.length - 1}
                aria-label="Move down"
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                className="admin-btn admin-btn-danger admin-btn-sm"
                onClick={() => removeCaseStudy(index)}
                disabled={draft.length <= 1}
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Number Badge</label>
              <input
                className="admin-input"
                value={item.number}
                onChange={(e) => updateField(index, "number", e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Category Eyebrow</label>
              <input
                className="admin-input"
                value={item.category}
                onChange={(e) => updateField(index, "category", e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Case Study Title</label>
              <input
                className="admin-input"
                value={item.title}
                onChange={(e) => updateField(index, "title", e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Preview Visual Style</label>
              <select
                className="admin-select"
                value={item.previewType}
                onChange={(e) =>
                  updateField(index, "previewType", e.target.value as FeaturedPreviewType)
                }
              >
                <option value="tacos">TACoS Reduction Visual</option>
                <option value="ranking">Organic Ranking Visual</option>
                <option value="qa">Software QA Visual</option>
              </select>
            </div>
            <div className="admin-field">
              <label>Metric Label</label>
              <input
                className="admin-input"
                value={item.metricLabel}
                onChange={(e) => updateField(index, "metricLabel", e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Metric Value</label>
              <input
                className="admin-input"
                value={item.metricValue}
                onChange={(e) => updateField(index, "metricValue", e.target.value)}
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Executive Summary</label>
            <textarea
              className="admin-textarea"
              value={item.summary}
              onChange={(e) => updateField(index, "summary", e.target.value)}
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Highlights (one per line)</label>
              <textarea
                className="admin-textarea"
                value={item.highlights.join("\n")}
                onChange={(e) =>
                  updateField(
                    index,
                    "highlights",
                    e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
              />
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Tools Used (comma-separated)</label>
              <textarea
                className="admin-textarea"
                value={item.tools.join(", ")}
                onChange={(e) =>
                  updateField(
                    index,
                    "tools",
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  )
                }
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* 2. SERVICES EDITOR */
export function ServicesEditor({
  items,
  saving,
  onSave,
}: {
  items: ServiceAreaItem[];
  saving: boolean;
  onSave: SavePortfolioFn;
}) {
  const [draft, setDraft] = useState<ServiceAreaItem[]>(items);
  const [query, setQuery] = useState("");

  function addService() {
    const num = String(draft.length + 1).padStart(2, "0");
    setDraft((prev) => [
      ...prev,
      {
        number: num,
        title: "New Marketplace Service",
        category: "AMAZON ADVERTISING",
        description: "Describe the scope and commercial value of this service.",
      },
    ]);
  }

  function updateService(index: number, key: keyof ServiceAreaItem, value: string) {
    setDraft((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)),
    );
  }

  function removeService(index: number) {
    setDraft((prev) => prev.filter((_, idx) => idx !== index));
  }

  const visible = draft
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>Marketplace &amp; QA Services ({draft.length})</h3>
          <p className="admin-topbar-sub">
            Powers the Services page, Amazon tabs on Home, and Resume service areas.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <input
            type="search"
            className="admin-input"
            placeholder="Filter services..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: "200px" }}
          />
          <button type="button" className="admin-btn" onClick={addService}>
            <Plus size={14} /> Add Service
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            disabled={saving}
            onClick={() =>
              onSave(
                { serviceAreas: draft },
                "Services",
                `Saved ${draft.length} service offerings`,
              )
            }
          >
            <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gap: "14px" }}>
        {visible.map(({ item, index }) => (
          <div key={`${item.number}-${index}`} className="admin-card">
            <div className="admin-section-head">
              <h3>
                {item.number} · {item.title || "Untitled Service"}
              </h3>
              <button
                type="button"
                className="admin-btn admin-btn-danger admin-btn-sm"
                onClick={() => removeService(index)}
                disabled={draft.length <= 1}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Number</label>
                <input
                  className="admin-input"
                  value={item.number}
                  onChange={(e) => updateService(index, "number", e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Category Tag</label>
                <input
                  className="admin-input"
                  value={item.category}
                  onChange={(e) => updateService(index, "category", e.target.value)}
                />
              </div>
            </div>
            <div className="admin-field">
              <label>Service Title</label>
              <input
                className="admin-input"
                value={item.title}
                onChange={(e) => updateService(index, "title", e.target.value)}
              />
            </div>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Description</label>
              <textarea
                className="admin-textarea"
                style={{ minHeight: "68px" }}
                value={item.description}
                onChange={(e) => updateService(index, "description", e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 3. EXPERIENCE & EDUCATION EDITOR */
export function ExperienceEditor({
  experience,
  education,
  saving,
  onSave,
}: {
  experience: ExperienceItem[];
  education: EducationDetails;
  saving: boolean;
  onSave: SavePortfolioFn;
}) {
  const [expDraft, setExpDraft] = useState<ExperienceItem[]>(experience);
  const [eduDraft, setEduDraft] = useState<EducationDetails>(education);

  function addRole() {
    const id = String(expDraft.length + 1).padStart(2, "0");
    setExpDraft((prev) => [
      {
        id,
        role: "New Role Title",
        company: "Company / Client",
        dates: "2026 – Present",
        type: "E-COMMERCE",
        description: "Describe responsibilities and impact.",
      },
      ...prev,
    ]);
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>Experience &amp; Education</h3>
          <p className="admin-topbar-sub">
            Updates the Experience Timeline, About page, Home Education panel, and Resume CV.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="admin-btn" onClick={addRole}>
            <Plus size={14} /> Add Role
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            disabled={saving}
            onClick={() =>
              onSave(
                { experience: expDraft, educationDetails: eduDraft },
                "Experience & Education",
                `Saved ${expDraft.length} roles and education credentials`,
              )
            }
          >
            <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {expDraft.map((role, idx) => (
        <div key={`${role.id}-${idx}`} className="admin-card">
          <div className="admin-section-head">
            <h3>
              {role.id} · {role.role} ({role.company})
            </h3>
            <button
              type="button"
              className="admin-btn admin-btn-danger admin-btn-sm"
              onClick={() => setExpDraft((prev) => prev.filter((_, i) => i !== idx))}
              disabled={expDraft.length <= 1}
            >
              <Trash2 size={13} /> Remove
            </button>
          </div>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Order ID</label>
              <input
                className="admin-input"
                value={role.id}
                onChange={(e) =>
                  setExpDraft((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, id: e.target.value } : r)),
                  )
                }
              />
            </div>
            <div className="admin-field">
              <label>Discipline Tag</label>
              <input
                className="admin-input"
                value={role.type}
                onChange={(e) =>
                  setExpDraft((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, type: e.target.value } : r)),
                  )
                }
              />
            </div>
            <div className="admin-field">
              <label>Role Title</label>
              <input
                className="admin-input"
                value={role.role}
                onChange={(e) =>
                  setExpDraft((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, role: e.target.value } : r)),
                  )
                }
              />
            </div>
            <div className="admin-field">
              <label>Company</label>
              <input
                className="admin-input"
                value={role.company}
                onChange={(e) =>
                  setExpDraft((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, company: e.target.value } : r)),
                  )
                }
              />
            </div>
          </div>
          <div className="admin-field">
            <label>Dates</label>
            <input
              className="admin-input"
              value={role.dates}
              onChange={(e) =>
                setExpDraft((prev) =>
                  prev.map((r, i) => (i === idx ? { ...r, dates: e.target.value } : r)),
                )
              }
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>Role Summary</label>
            <textarea
              className="admin-textarea"
              value={role.description}
              onChange={(e) =>
                setExpDraft((prev) =>
                  prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)),
                )
              }
            />
          </div>
        </div>
      ))}

      <div className="admin-card">
        <div className="admin-section-head">
          <h3>Education Details</h3>
        </div>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Degree</label>
            <input
              className="admin-input"
              value={eduDraft.degree}
              onChange={(e) => setEduDraft({ ...eduDraft, degree: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Institution</label>
            <input
              className="admin-input"
              value={eduDraft.institution}
              onChange={(e) => setEduDraft({ ...eduDraft, institution: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Graduated</label>
            <input
              className="admin-input"
              value={eduDraft.graduated}
              onChange={(e) => setEduDraft({ ...eduDraft, graduated: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>CGPA</label>
            <input
              className="admin-input"
              value={eduDraft.cgpa}
              onChange={(e) => setEduDraft({ ...eduDraft, cgpa: e.target.value })}
            />
          </div>
        </div>
        <div className="admin-field" style={{ marginBottom: 0 }}>
          <label>Academic Summary</label>
          <textarea
            className="admin-textarea"
            value={eduDraft.summary}
            onChange={(e) => setEduDraft({ ...eduDraft, summary: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}

/* 4. SKILLS & TOOLS EDITOR */
export function SkillsEditor({
  skillGroups,
  saving,
  onSave,
}: {
  skillGroups: SkillGroups;
  saving: boolean;
  onSave: SavePortfolioFn;
}) {
  const [draft, setDraft] = useState<SkillGroups>(skillGroups);
  const [newTool, setNewTool] = useState<{ ecommerce: string; qa: string }>({
    ecommerce: "",
    qa: "",
  });
  const [newSkill, setNewSkill] = useState<{ ecommerce: string; qa: string }>({
    ecommerce: "",
    qa: "",
  });

  function addItem(groupKey: "ecommerce" | "qa", field: "tools" | "skills") {
    const val = (field === "tools" ? newTool[groupKey] : newSkill[groupKey]).trim();
    if (!val) return;
    setDraft((prev) => ({
      ...prev,
      [groupKey]: {
        ...prev[groupKey],
        [field]: [...prev[groupKey][field], val],
      },
    }));
    if (field === "tools") {
      setNewTool((prev) => ({ ...prev, [groupKey]: "" }));
    } else {
      setNewSkill((prev) => ({ ...prev, [groupKey]: "" }));
    }
  }

  function removeItem(groupKey: "ecommerce" | "qa", field: "tools" | "skills", idx: number) {
    setDraft((prev) => ({
      ...prev,
      [groupKey]: {
        ...prev[groupKey],
        [field]: prev[groupKey][field].filter((_, i) => i !== idx),
      },
    }));
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>Skills &amp; Tools Matrix</h3>
          <p className="admin-topbar-sub">
            Controls the Skills &amp; Tools page, Home Technical Strip, and Resume skills.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={saving}
          onClick={() =>
            onSave(
              { skillGroups: draft },
              "Skills & Tools",
              "Updated E-Commerce and QA skillsets",
            )
          }
        >
          <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {(["ecommerce", "qa"] as const).map((groupKey) => {
        const group = draft[groupKey];
        return (
          <div key={groupKey} className="admin-card" style={{ display: "grid", gap: "16px" }}>
            <div className="admin-field" style={{ marginBottom: 0 }}>
              <label>Category Label ({groupKey})</label>
              <input
                className="admin-input"
                value={group.label}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    [groupKey]: { ...prev[groupKey], label: e.target.value },
                  }))
                }
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "8px" }}>
                Tools &amp; Platforms ({group.tools.length})
              </label>
              <div className="admin-pill-row" style={{ marginBottom: "10px" }}>
                {group.tools.map((tool, idx) => (
                  <span key={`${tool}-${idx}`} className="admin-chip">
                    {tool}
                    <button
                      type="button"
                      aria-label={`Remove ${tool}`}
                      onClick={() => removeItem(groupKey, "tools", idx)}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: "8px", maxWidth: "420px" }}>
                <input
                  className="admin-input"
                  placeholder="Add tool (e.g. DataDive, Playwright)"
                  value={newTool[groupKey]}
                  onChange={(e) =>
                    setNewTool((prev) => ({ ...prev, [groupKey]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addItem(groupKey, "tools");
                    }
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-gold"
                  onClick={() => addItem(groupKey, "tools")}
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "8px" }}>
                Core Skills ({group.skills.length})
              </label>
              <div className="admin-pill-row" style={{ marginBottom: "10px" }}>
                {group.skills.map((skill, idx) => (
                  <span key={`${skill}-${idx}`} className="admin-chip">
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() => removeItem(groupKey, "skills", idx)}
                    >
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: "8px", maxWidth: "420px" }}>
                <input
                  className="admin-input"
                  placeholder="Add core skill..."
                  value={newSkill[groupKey]}
                  onChange={(e) =>
                    setNewSkill((prev) => ({ ...prev, [groupKey]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addItem(groupKey, "skills");
                    }
                  }}
                />
                <button
                  type="button"
                  className="admin-btn admin-btn-gold"
                  onClick={() => addItem(groupKey, "skills")}
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* 5. ACHIEVEMENTS EDITOR */
export function AchievementsEditor({
  items,
  saving,
  onSave,
}: {
  items: AchievementItem[];
  saving: boolean;
  onSave: SavePortfolioFn;
}) {
  const [draft, setDraft] = useState<AchievementItem[]>(items);

  function addMetric() {
    setDraft((prev) => [
      ...prev,
      {
        id: `ach-${Date.now().toString(36)}`,
        display: "100%",
        label: "New portfolio outcome",
        value: 100,
        suffix: "%",
      },
    ]);
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>Verified Outcomes &amp; KPIs ({draft.length})</h3>
          <p className="admin-topbar-sub">
            Displayed on Home Highlights, Achievements page, and Resume CV.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="admin-btn" onClick={addMetric}>
            <Plus size={14} /> Add Outcome
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            disabled={saving}
            onClick={() =>
              onSave(
                { achievements: draft },
                "Achievements",
                `Updated ${draft.length} verified outcome metrics`,
              )
            }
          >
            <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gap: "14px" }}>
        {draft.map((item, idx) => (
          <div key={item.id} className="admin-card">
            <div className="admin-section-head">
              <h3>
                0{idx + 1} · {item.display} — {item.label}
              </h3>
              <button
                type="button"
                className="admin-btn admin-btn-danger admin-btn-sm"
                onClick={() => setDraft((prev) => prev.filter((_, i) => i !== idx))}
                disabled={draft.length <= 1}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
            <div className="admin-form-grid">
              <div className="admin-field">
                <label>Display Text</label>
                <input
                  className="admin-input"
                  value={item.display}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev.map((a, i) => (i === idx ? { ...a, display: e.target.value } : a)),
                    )
                  }
                />
              </div>
              <div className="admin-field">
                <label>Outcome Label</label>
                <input
                  className="admin-input"
                  value={item.label}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev.map((a, i) => (i === idx ? { ...a, label: e.target.value } : a)),
                    )
                  }
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Numeric Value (optional for counter animation)</label>
                <input
                  type="number"
                  className="admin-input"
                  value={item.value ?? ""}
                  placeholder="Leave blank for text range"
                  onChange={(e) => {
                    const val = e.target.value === "" ? null : Number(e.target.value);
                    setDraft((prev) =>
                      prev.map((a, i) => (i === idx ? { ...a, value: val } : a)),
                    );
                  }}
                />
              </div>
              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label>Suffix (e.g. %, +)</label>
                <input
                  className="admin-input"
                  value={item.suffix}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev.map((a, i) => (i === idx ? { ...a, suffix: e.target.value } : a)),
                    )
                  }
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 6. PROFILE & CONTACT SETTINGS */
export function SettingsEditor({
  portfolio,
  saving,
  onSave,
  onReset,
  onNotify,
}: {
  portfolio: PortfolioData;
  saving: boolean;
  onSave: SavePortfolioFn;
  onReset: () => Promise<void>;
  onNotify?: (msg: string) => void;
}) {
  const [profile, setProfile] = useState<ProfileSettings>(portfolio.profile);
  const [contact, setContact] = useState<ContactDetails>(portfolio.contactDetails);
  const [confirmReset, setConfirmReset] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setUpdatingPassword(true);
    try {
      const res = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        onNotify?.(json.message || "Could not update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      onNotify?.(json.message || "Password updated in Supabase Auth.");
    } finally {
      setUpdatingPassword(false);
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(portfolio, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `abdul-rauf-bilal-portfolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "16px" }}>Profile &amp; Contact Settings</h3>
          <p className="admin-topbar-sub">
            Updates contact channels, WhatsApp links, Footer, Contact page, and Resume header.
          </p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={saving}
          onClick={() =>
            onSave(
              { profile, contactDetails: contact },
              "Profile & Contact",
              "Updated profile and contact channels",
            )
          }
        >
          <Save size={14} /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-section-head">
          <h3>Identity &amp; Availability</h3>
        </div>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Full Name</label>
            <input
              className="admin-input"
              value={profile.fullName}
              onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Role Title</label>
            <input
              className="admin-input"
              value={profile.roleTitle}
              onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Availability</label>
            <input
              className="admin-input"
              value={profile.availability}
              onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Location</label>
            <input
              className="admin-input"
              value={contact.location}
              onChange={(e) => setContact({ ...contact, location: e.target.value })}
            />
          </div>
        </div>
        <div className="admin-field" style={{ marginBottom: 0 }}>
          <label>Short Bio</label>
          <textarea
            className="admin-textarea"
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
          />
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-section-head">
          <h3>Direct Contact &amp; WhatsApp Routing</h3>
        </div>
        <div className="admin-form-grid">
          <div className="admin-field">
            <label>Email Address</label>
            <input
              type="email"
              className="admin-input"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Display Phone</label>
            <input
              className="admin-input"
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>Tel Link (e.g. +923270022868)</label>
            <input
              className="admin-input"
              value={contact.phoneHref}
              onChange={(e) => setContact({ ...contact, phoneHref: e.target.value })}
            />
          </div>
          <div className="admin-field">
            <label>WhatsApp Digits (e.g. 923270022868)</label>
            <input
              className="admin-input"
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>LinkedIn URL</label>
            <input
              className="admin-input"
              value={contact.linkedin}
              onChange={(e) => setContact({ ...contact, linkedin: e.target.value })}
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label>LinkedIn Display Label</label>
            <input
              className="admin-input"
              value={contact.linkedinLabel}
              onChange={(e) => setContact({ ...contact, linkedinLabel: e.target.value })}
            />
          </div>
        </div>
      </div>

      <form className="admin-card" onSubmit={handlePasswordChange}>
        <div className="admin-section-head">
          <h3>
            <KeyRound size={15} style={{ display: "inline", marginRight: "8px", verticalAlign: "-2px" }} />
            Admin Password Security (Supabase Auth)
          </h3>
        </div>
        <div className="admin-form-grid">
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label htmlFor="sec-current-pass">Current Password</label>
            <input
              id="sec-current-pass"
              type="password"
              className="admin-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="admin-field" style={{ marginBottom: 0 }}>
            <label htmlFor="sec-new-pass">New Password (min 8 chars)</label>
            <input
              id="sec-new-pass"
              type="password"
              className="admin-input"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "14px" }}>
          <button
            type="submit"
            className="admin-btn admin-btn-gold"
            disabled={updatingPassword}
          >
            {updatingPassword ? "Updating..." : "Update Admin Password"}
          </button>
        </div>
      </form>

      <div className="admin-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "15px" }}>Backup &amp; Recovery</h3>
          <p className="admin-topbar-sub">
            Export a JSON snapshot of your portfolio data or restore original defaults.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" className="admin-btn" onClick={handleExportJson}>
            <Download size={14} /> Export JSON
          </button>

          {confirmReset ? (
            <>
              <button
                type="button"
                className="admin-btn admin-btn-danger"
                disabled={saving}
                onClick={async () => {
                  await onReset();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset All
              </button>
              <button
                type="button"
                className="admin-btn"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="admin-btn admin-btn-danger"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={14} /> Restore Defaults
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
