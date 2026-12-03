"use client";

import React, { useState, useRef } from "react";
import styles from "../admin.module.css";
import {
  CONTACT_ICON_OPTIONS,
  renderContactIcon,
  type SocialLinkItem,
} from "@/components/Contact/Contact";

interface ContactManagerProps {
  items: SocialLinkItem[];
  mutate: () => Promise<unknown>;
  onStatus: (status: { type: "success" | "error"; text: string } | null) => void;
}

export default function ContactManager({ items, mutate, onStatus }: ContactManagerProps) {
  const [activeTab, setActiveTab] = useState<"create" | "manage">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [icon, setIcon] = useState("github");
  const [href, setHref] = useState("");
  const [customIcon, setCustomIcon] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setIcon("github");
    setHref("");
    setCustomIcon("");
  };

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    onStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "contacts");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setCustomIcon(data.url);
        onStatus({ type: "success", text: "Ikon custom berhasil diunggah!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal mengunggah ikon" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat upload" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      onStatus({ type: "error", text: "Nama platform / contact wajib diisi!" });
      return;
    }
    if (!href.trim()) {
      onStatus({ type: "error", text: "URL tujuan wajib diisi!" });
      return;
    }

    setIsSubmitting(true);
    onStatus(null);

    const payload = {
      id: editingId || undefined,
      name: name.trim(),
      icon: icon.trim() || "link",
      href: href.trim(),
      customIcon: customIcon.trim() || null,
    };

    try {
      const isEdit = editingId !== null;
      const res = await fetch("/api/contacts", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({
          type: "success",
          text: isEdit ? "Contact berhasil diperbarui!" : "Contact baru berhasil ditambahkan!",
        });
        resetForm();
        if (isEdit) setActiveTab("manage");
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menyimpan contact" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menyimpan contact" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (item: SocialLinkItem) => {
    setEditingId(item.id);
    setName(item.name);
    setIcon(item.icon);
    setHref(item.href);
    setCustomIcon(item.customIcon || "");
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus contact / social link ini?")) return;
    try {
      const res = await fetch(`/api/contacts?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({ type: "success", text: "Contact berhasil dihapus!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menghapus contact" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menghapus contact" });
    }
  };

  return (
    <>
      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "create" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("create")}
        >
          {editingId ? "Edit Contact" : "Tambah Contact Baru"}
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "manage" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          Kelola Contact ({items.length})
        </button>
      </div>

      {activeTab === "create" && (
        <div className={styles.createGrid}>
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>
              {editingId ? `Edit Contact (${editingId})` : "Form Tambah Contact / Social Link"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="contactName">Nama Platform / Label *</label>
                <input
                  id="contactName"
                  type="text"
                  className={styles.input}
                  placeholder="Contoh: YouTube, Telegram, GitHub"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="contactHref">Link Tujuan (URL / mailto:) *</label>
                <input
                  id="contactHref"
                  type="text"
                  className={styles.input}
                  placeholder="https://... atau mailto:nama@email.com"
                  value={href}
                  onChange={(e) => setHref(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Pilih Ikon Bawaan</label>
                <div className={styles.iconPickerGrid}>
                  {CONTACT_ICON_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`${styles.iconOption} ${icon === opt.value && !customIcon ? styles.iconOptionActive : ""}`}
                      onClick={() => {
                        setIcon(opt.value);
                        setCustomIcon("");
                      }}
                    >
                      <div style={{ transform: "scale(0.75)", height: "28px", display: "flex", alignItems: "center" }}>
                        {renderContactIcon(opt.value)}
                      </div>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Atau Ikon Custom (Opsional, PNG/SVG URL)</label>
                <div className={styles.uploadBox}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className={styles.fileInput}
                    accept="image/*,.svg"
                    onChange={handleIconUpload}
                  />
                  <div className={styles.uploadTrigger} onClick={() => fileInputRef.current?.click()}>
                    {isUploading ? "Mengunggah ikon..." : "Upload Gambar Ikon Custom (Opsional)"}
                  </div>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="Kosongkan untuk pakai ikon bawaan"
                    value={customIcon}
                    onChange={(e) => setCustomIcon(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "1.5rem" }}>
                <button type="submit" className={styles.primaryBtn} disabled={isSubmitting || isUploading}>
                  {isSubmitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Contact"}
                </button>
                {editingId && (
                  <button type="button" className={styles.secondaryBtn} onClick={resetForm}>
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className={styles.previewSticky}>
            <div className={styles.previewHeading}>
              <span>Live Social Card Preview</span>
            </div>
            <div
              style={{
                width: "140px",
                background: "#141414",
                border: "1px solid rgba(255,255,255,0.1)",
                display: "flex",
                flexDirection: "column",
                margin: "0 auto",
              }}
            >
              <div
                style={{
                  background: "#1c1c24",
                  borderBottom: "1px solid rgba(255,255,255,0.07)",
                  padding: "7px 10px",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: "#d4d4d8",
                  textAlign: "center",
                }}
              >
                {name || "Platform"}
              </div>
              <div
                style={{
                  height: "92px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {renderContactIcon(icon, customIcon || null)}
              </div>
            </div>
            <p style={{ textAlign: "center", fontSize: "0.75rem", color: "#71717a", marginTop: "0.75rem", wordBreak: "break-all" }}>
              {href || "https://..."}
            </p>
          </div>
        </div>
      )}

      {activeTab === "manage" && (
        <div className={styles.manageList}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>Belum ada contact link.</div>
          ) : (
            items.map((item) => (
              <div key={item.id} className={styles.feedItemRow}>
                <div className={styles.rowThumb} style={{ background: "#141418", padding: "6px" }}>
                  <div style={{ transform: "scale(0.75)", display: "flex", alignItems: "center" }}>
                    {renderContactIcon(item.icon, item.customIcon)}
                  </div>
                </div>
                <div className={styles.feedItemInfo}>
                  <div className={styles.feedItemHeader}>
                    <h3 className={styles.feedItemTitle}>{item.name}</h3>
                    <span className={styles.miniTag}>{item.customIcon ? "custom" : item.icon}</span>
                  </div>
                  <div className={styles.feedItemSnippet}>{item.href}</div>
                </div>
                <div className={styles.feedItemActions}>
                  <button type="button" className={styles.secondaryBtn} onClick={() => handleStartEdit(item)}>
                    Edit
                  </button>
                  <button type="button" className={styles.dangerBtn} onClick={() => handleDelete(item.id)}>
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
}

