"use client";

import { ChangeEvent, DragEvent, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Image as ImageIcon,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type { PortfolioData } from "@/lib/portfolio-types";

interface MediaItem {
  name: string;
  url: string;
  source: "upload" | "builtin";
  sizeBytes: number;
  updatedAt: string;
}

type SavePortfolioFn = (
  patch: Partial<PortfolioData>,
  section: string,
  detail: string,
) => Promise<void>;

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaTab({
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
  const [images, setImages] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [filter, setFilter] = useState<"all" | "upload" | "builtin">("all");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function loadMedia() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/media", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { images?: MediaItem[] };
        setImages(json.images ?? []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMedia();
  }, []);

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as { item?: MediaItem; message?: string };
      if (!res.ok || !json.item) {
        onNotify(json.message || "Upload failed.");
        return;
      }
      setImages((prev) => [json.item!, ...prev]);
      onNotify(`Uploaded ${json.item.name}`);
    } finally {
      setUploading(false);
    }
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void uploadFile(file);
    e.target.value = "";
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  }

  async function handleAssign(
    slot: "logo" | "hero" | "about",
    url: string,
  ) {
    if (slot === "logo") {
      await onSave(
        {
          cms: {
            ...portfolio.cms,
            brand: { ...portfolio.cms.brand, logoUrl: url },
          },
        },
        "Media Library",
        `Updated Navbar Logo to ${url}`,
      );
      return;
    }

    await onSave(
      {
        cms: {
          ...portfolio.cms,
          media: {
            ...portfolio.cms.media,
            [slot === "hero" ? "heroPortraitUrl" : "aboutPortraitUrl"]: url,
          },
        },
      },
      "Media Library",
      `Updated ${slot === "hero" ? "Hero" : "About"} portrait to ${url}`,
    );
  }

  async function handleDelete(item: MediaItem) {
    const res = await fetch(`/api/admin/media?name=${encodeURIComponent(item.name)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { message?: string };
    if (!res.ok) {
      onNotify(json.message || "Could not delete file.");
      return;
    }
    setImages((prev) => prev.filter((img) => img.url !== item.url));
    setConfirmDelete(null);
    onNotify(`Deleted ${item.name}`);
  }

  function copyPath(url: string) {
    void navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    onNotify(`Copied ${url}`);
    window.setTimeout(() => {
      setCopiedUrl((curr) => (curr === url ? null : curr));
    }, 2000);
  }

  const visibleImages = images.filter((img) =>
    filter === "all" ? true : img.source === filter,
  );

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      {/* Active Slots Summary */}
      <div className="admin-card">
        <div className="admin-section-head">
          <div>
            <h3>Currently Active Site Media</h3>
            <p className="admin-topbar-sub">
              Click any image below to assign it live to Navbar Logo, Hero Portrait, or About Portrait
            </p>
          </div>
          <Sparkles size={16} color="#dec080" />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
          }}
        >
          {[
            {
              label: "Navbar Logo",
              url: portfolio.cms.brand.logoUrl || "Built-in AB Emblem",
              isImage: Boolean(portfolio.cms.brand.logoUrl),
            },
            {
              label: "Hero Portrait",
              url: portfolio.cms.media.heroPortraitUrl,
              isImage: true,
            },
            {
              label: "About Portrait",
              url: portfolio.cms.media.aboutPortraitUrl,
              isImage: true,
            },
          ].map((slot) => (
            <div
              key={slot.label}
              className="admin-list-item"
              style={{ display: "flex", alignItems: "center", gap: "12px" }}
            >
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "6px",
                  border: "1px solid var(--border)",
                  background: "#141820",
                  display: "grid",
                  placeItems: "center",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                {slot.isImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={slot.url}
                    alt={slot.label}
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                ) : (
                  <ImageIcon size={18} color="#dec080" />
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <small style={{ display: "block", fontSize: "10.5px", color: "var(--accent-champagne)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {slot.label}
                </small>
                <strong style={{ display: "block", fontSize: "12.5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {slot.url}
                </strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Upload Dropzone */}
      <label
        className={`admin-media-dropzone${dragOver ? " is-drag-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <Upload size={22} color="#dec080" />
        <div>
          <strong style={{ display: "block", fontSize: "14px" }}>
            {uploading ? "Uploading image..." : "Drop an image here or click to upload"}
          </strong>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
            Supports PNG, JPG, JPEG, WEBP (max 5MB) · Stored in Supabase Storage bucket <code>portfolio-media</code>
          </span>
        </div>
        <input
          type="file"
          accept=".png,.jpg,.jpeg,.webp"
          hidden
          disabled={uploading}
          onChange={handleInputChange}
        />
      </label>

      {/* Filter & Grid */}
      <div className="admin-card">
        <div className="admin-section-head">
          <h3>Media Assets ({visibleImages.length})</h3>
          <div className="admin-pill-row">
            {[
              { id: "all" as const, label: `All (${images.length})` },
              {
                id: "upload" as const,
                label: `Uploaded (${images.filter((i) => i.source === "upload").length})`,
              },
              {
                id: "builtin" as const,
                label: `Built-in (${images.filter((i) => i.source === "builtin").length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`admin-filter-pill${filter === tab.id ? " is-active" : ""}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>Loading media assets...</p>
        ) : visibleImages.length === 0 ? (
          <div className="admin-list-item" style={{ color: "var(--text-secondary)" }}>
            No images found in this filter. Upload one above to get started.
          </div>
        ) : (
          <div className="admin-media-grid">
            {visibleImages.map((item) => {
              const isLogo = portfolio.cms.brand.logoUrl === item.url;
              const isHero = portfolio.cms.media.heroPortraitUrl === item.url;
              const isAbout = portfolio.cms.media.aboutPortraitUrl === item.url;

              return (
                <div key={item.url} className="admin-media-card">
                  <div className="admin-media-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt={item.name} />
                    <span className="admin-media-source">
                      {item.source === "upload" ? "Uploaded" : "Built-in"}
                    </span>
                  </div>

                  <div className="admin-media-body">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", alignItems: "center" }}>
                      <strong title={item.name} style={{ fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {item.name}
                      </strong>
                      <span style={{ fontSize: "11px", color: "var(--text-muted)", flexShrink: 0 }}>
                        {formatBytes(item.sizeBytes)}
                      </span>
                    </div>

                    <div style={{ fontSize: "11.5px", color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.url}
                    </div>

                    <div className="admin-pill-row" style={{ gap: "6px", marginTop: "4px" }}>
                      <button
                        type="button"
                        disabled={saving}
                        className={`admin-btn admin-btn-sm${isLogo ? " admin-btn-gold" : ""}`}
                        onClick={() => handleAssign("logo", item.url)}
                      >
                        {isLogo ? <Check size={12} /> : null}
                        Navbar Logo
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        className={`admin-btn admin-btn-sm${isHero ? " admin-btn-gold" : ""}`}
                        onClick={() => handleAssign("hero", item.url)}
                      >
                        {isHero ? <Check size={12} /> : null}
                        Hero
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        className={`admin-btn admin-btn-sm${isAbout ? " admin-btn-gold" : ""}`}
                        onClick={() => handleAssign("about", item.url)}
                      >
                        {isAbout ? <Check size={12} /> : null}
                        About
                      </button>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", paddingTop: "8px", borderTop: "1px solid var(--border)" }}>
                      <button
                        type="button"
                        className="admin-btn admin-btn-sm"
                        onClick={() => copyPath(item.url)}
                      >
                        {copiedUrl === item.url ? <Check size={12} /> : <Copy size={12} />}
                        {copiedUrl === item.url ? "Copied" : "Copy URL"}
                      </button>

                      {item.source === "upload" && (
                        confirmDelete === item.url ? (
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button
                              type="button"
                              className="admin-btn admin-btn-danger admin-btn-sm"
                              onClick={() => handleDelete(item)}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="admin-btn admin-btn-sm"
                              onClick={() => setConfirmDelete(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger admin-btn-sm"
                            onClick={() => setConfirmDelete(item.url)}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
