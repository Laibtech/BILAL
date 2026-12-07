"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Mail,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { InquiryRecord, InquiryStatus } from "@/lib/portfolio-types";

const STATUS_FILTERS: Array<{ value: "all" | InquiryStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "in_progress", label: "In Progress" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

function buildReplyWhatsAppHref(inquiry: InquiryRecord) {
  const digits = inquiry.phone.replace(/[^\d]/g, "");
  const text = `Hello ${inquiry.name},\n\nThank you for reaching out regarding "${inquiry.service}". I've reviewed your inquiry and would love to discuss next steps.\n\nBest regards,\nAbdul Rauf Bilal`;
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function InquiriesTab({
  inquiries,
  selectedId,
  onSelectId,
  onInquiriesChange,
  onNotify,
}: {
  inquiries: InquiryRecord[];
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onInquiriesChange: (next: InquiryRecord[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | InquiryStatus>("all");
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [showAddModal, setShowAddModal] = useState(false);

  // Manual inquiry state
  const [mName, setMName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mService, setMService] = useState("Amazon PPC Campaign Management");
  const [mBudget, setMBudget] = useState("AED 3,000 – 8,000 / $800 – $2,200");
  const [mMessage, setMMessage] = useState("");
  const [mNotes, setMNotes] = useState("");
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.service.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, filter, search]);

  const activeInquiry =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null;

  const currentNotesValue = activeInquiry
    ? notesDraft[activeInquiry.id] ?? activeInquiry.notes
    : "";

  async function handleStatusUpdate(id: string, status: InquiryStatus) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = (await res.json()) as { inquiry?: InquiryRecord; message?: string };
      if (!res.ok || !json.inquiry) {
        onNotify(json.message || "Failed to update status.");
        return;
      }
      onInquiriesChange(
        inquiries.map((item) => (item.id === id ? json.inquiry! : item)),
      );
      onNotify(`Marked inquiry as ${status.replace("_", " ")}`);
    } finally {
      setSavingId(null);
    }
  }

  async function handleSaveNotes(id: string) {
    setSavingId(id);
    try {
      const notes = notesDraft[id] ?? "";
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const json = (await res.json()) as { inquiry?: InquiryRecord; message?: string };
      if (!res.ok || !json.inquiry) {
        onNotify(json.message || "Failed to save notes.");
        return;
      }
      onInquiriesChange(
        inquiries.map((item) => (item.id === id ? json.inquiry! : item)),
      );
      onNotify("Admin notes saved");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(id: string) {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onNotify("Could not delete inquiry.");
        return;
      }
      const next = inquiries.filter((i) => i.id !== id);
      onInquiriesChange(next);
      setConfirmDeleteId(null);
      if (selectedId === id) {
        onSelectId(next[0]?.id ?? null);
      }
      onNotify("Inquiry deleted");
    } finally {
      setSavingId(null);
    }
  }

  async function handleCreateManual(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: mName,
          email: mEmail,
          phone: mPhone,
          service: mService,
          budget: mBudget,
          message: mMessage,
          notes: mNotes,
        }),
      });
      const json = (await res.json()) as { inquiry?: InquiryRecord; message?: string };
      if (!res.ok || !json.inquiry) {
        onNotify(json.message || "Could not create inquiry.");
        return;
      }
      onInquiriesChange([json.inquiry, ...inquiries]);
      onSelectId(json.inquiry.id);
      setShowAddModal(false);
      setMName("");
      setMEmail("");
      setMPhone("");
      setMMessage("");
      setMNotes("");
      onNotify("Manual inquiry logged");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="admin-card" style={{ padding: "16px 20px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div className="admin-pill-row">
            {STATUS_FILTERS.map((f) => {
              const count =
                f.value === "all"
                  ? inquiries.length
                  : inquiries.filter((i) => i.status === f.value).length;
              return (
                <button
                  key={f.value}
                  type="button"
                  className={`admin-filter-pill${filter === f.value ? " is-active" : ""}`}
                  onClick={() => setFilter(f.value)}
                >
                  {f.label} ({count})
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={14}
                style={{
                  position: "absolute",
                  left: "11px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
              <input
                type="search"
                className="admin-input"
                placeholder="Search leads..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: "32px", width: "220px" }}
              />
            </div>

            <button
              type="button"
              className="admin-btn admin-btn-primary"
              onClick={() => setShowAddModal((v) => !v)}
            >
              {showAddModal ? <X size={14} /> : <Plus size={14} />}
              {showAddModal ? "Close Form" : "Log Lead"}
            </button>
          </div>
        </div>
      </div>

      {showAddModal && (
        <form className="admin-card" onSubmit={handleCreateManual}>
          <div className="admin-section-head">
            <h3>Log New Manual Lead / Inquiry</h3>
            <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
              From WhatsApp, LinkedIn, or referral
            </span>
          </div>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label>Client Name *</label>
              <input
                className="admin-input"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                required
                placeholder="Client full name"
              />
            </div>
            <div className="admin-field">
              <label>Email *</label>
              <input
                type="email"
                className="admin-input"
                value={mEmail}
                onChange={(e) => setMEmail(e.target.value)}
                required
                placeholder="client@brand.com"
              />
            </div>
            <div className="admin-field">
              <label>Phone / WhatsApp</label>
              <input
                className="admin-input"
                value={mPhone}
                onChange={(e) => setMPhone(e.target.value)}
                placeholder="+971 50 ..."
              />
            </div>
            <div className="admin-field">
              <label>Service *</label>
              <input
                className="admin-input"
                value={mService}
                onChange={(e) => setMService(e.target.value)}
                required
              />
            </div>
            <div className="admin-field">
              <label>Budget</label>
              <input
                className="admin-input"
                value={mBudget}
                onChange={(e) => setMBudget(e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label>Internal Note</label>
              <input
                className="admin-input"
                value={mNotes}
                onChange={(e) => setMNotes(e.target.value)}
                placeholder="Optional follow-up note"
              />
            </div>
          </div>
          <div className="admin-field">
            <label>Project Details *</label>
            <textarea
              className="admin-textarea"
              value={mMessage}
              onChange={(e) => setMMessage(e.target.value)}
              required
              placeholder="Summarize client requirements..."
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button
              type="button"
              className="admin-btn"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-btn admin-btn-primary"
              disabled={creating}
            >
              {creating ? "Saving..." : "Save Lead"}
            </button>
          </div>
        </form>
      )}

      <div className="admin-split-inbox">
        <div className="admin-card">
          <div className="admin-section-head">
            <h3>Inbox ({filtered.length})</h3>
          </div>
          <div className="admin-list">
            {filtered.map((item) => {
              const isSelected = activeInquiry?.id === item.id;
              return (
                <div
                  key={item.id}
                  className={`admin-list-item is-clickable${isSelected ? " is-selected" : ""}`}
                  onClick={() => {
                    onSelectId(item.id);
                    setConfirmDeleteId(null);
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center", marginBottom: "5px" }}>
                    <strong style={{ fontSize: "14px" }}>{item.name}</strong>
                    <span className={`admin-badge admin-badge-${item.status}`}>
                      {item.status.replace("_", " ")}
                    </span>
                  </div>
                  <div style={{ fontSize: "12.5px", color: "var(--accent-champagne)", marginBottom: "4px" }}>
                    {item.service}
                  </div>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--text-secondary)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {item.message}
                  </p>
                  <div style={{ marginTop: "8px", fontSize: "11px", color: "var(--text-muted)", display: "flex", justifyContent: "space-between" }}>
                    <span>{item.email}</span>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="admin-list-item" style={{ color: "var(--text-secondary)" }}>
                No matching inquiries found.
              </div>
            )}
          </div>
        </div>

        <div className="admin-card">
          {activeInquiry ? (
            <div style={{ display: "grid", gap: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
                <div>
                  <span className="eyebrow">LEAD DETAILS</span>
                  <h3 style={{ margin: "8px 0 4px", fontSize: "20px" }}>{activeInquiry.name}</h3>
                  <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                    {activeInquiry.email}
                    {activeInquiry.phone ? ` · ${activeInquiry.phone}` : ""}
                  </div>
                </div>
                <span className={`admin-badge admin-badge-${activeInquiry.status}`}>
                  {activeInquiry.status.replace("_", " ")}
                </span>
              </div>

              <div className="admin-form-grid" style={{ gap: "10px" }}>
                <div className="admin-list-item" style={{ padding: "10px 12px" }}>
                  <small style={{ display: "block", fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Service Required
                  </small>
                  <strong style={{ fontSize: "13px", color: "var(--accent-champagne)" }}>
                    {activeInquiry.service}
                  </strong>
                </div>
                <div className="admin-list-item" style={{ padding: "10px 12px" }}>
                  <small style={{ display: "block", fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Budget / Engagement
                  </small>
                  <strong style={{ fontSize: "13px" }}>
                    {activeInquiry.budget || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="admin-list-item">
                <small style={{ display: "block", fontSize: "10px", color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px" }}>
                  Project Message
                </small>
                <p style={{ margin: 0, fontSize: "13.5px", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                  {activeInquiry.message}
                </p>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase", color: "var(--text-secondary)", marginBottom: "8px" }}>
                  Pipeline Status
                </label>
                <div className="admin-pill-row">
                  {(["new", "in_progress", "replied", "archived"] as InquiryStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={savingId === activeInquiry.id}
                      className={`admin-filter-pill${activeInquiry.status === st ? " is-active" : ""}`}
                      onClick={() => handleStatusUpdate(activeInquiry.id, st)}
                    >
                      {st.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-field" style={{ marginBottom: 0 }}>
                <label htmlFor="inquiry-notes">Private Admin Notes</label>
                <textarea
                  id="inquiry-notes"
                  className="admin-textarea"
                  value={currentNotesValue}
                  onChange={(e) =>
                    setNotesDraft((prev) => ({
                      ...prev,
                      [activeInquiry.id]: e.target.value,
                    }))
                  }
                  placeholder="Add call summary, proposal amount, or follow-up date..."
                />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "6px" }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn-gold admin-btn-sm"
                    disabled={savingId === activeInquiry.id}
                    onClick={() => handleSaveNotes(activeInquiry.id)}
                  >
                    Save Notes
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap", paddingTop: "12px", borderTop: "1px solid var(--border)" }}>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <a
                    className="admin-btn admin-btn-primary admin-btn-sm"
                    href={buildReplyWhatsAppHref(activeInquiry)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={14} /> Reply via WhatsApp
                  </a>
                  <a
                    className="admin-btn admin-btn-sm"
                    href={`mailto:${activeInquiry.email}?subject=${encodeURIComponent(`Re: ${activeInquiry.service}`)}`}
                  >
                    <Mail size={14} /> Email Client
                  </a>
                </div>

                {confirmDeleteId === activeInquiry.id ? (
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger admin-btn-sm"
                      disabled={savingId === activeInquiry.id}
                      onClick={() => handleDelete(activeInquiry.id)}
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-sm"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    onClick={() => setConfirmDeleteId(activeInquiry.id)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p style={{ margin: 0, color: "var(--text-secondary)" }}>
              Select an inquiry on the left to view full details and take action.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
