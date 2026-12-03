"use client";

import React, { useState, useRef } from "react";
import styles from "../admin.module.css";
import type { MemoryItem } from "@/components/Memory/Memory";

interface MemoryManagerProps {
  items: MemoryItem[];
  mutate: () => Promise<unknown>;
  onStatus: (status: { type: "success" | "error"; text: string } | null) => void;
}

const getShortDate = () =>
  new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const CATEGORY_PRESETS = ["Moment", "Travel", "School", "Friends", "Event", "Milestone"];

export default function MemoryManager({ items, mutate, onStatus }: MemoryManagerProps) {
  const [activeTab, setActiveTab] = useState<"create" | "manage">("create");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(getShortDate());
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("Moment");
  const [image, setImage] = useState("");
  const [captionEn, setCaptionEn] = useState("");
  const [captionId, setCaptionId] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDate(getShortDate());
    setLocation("");
    setCategory("Moment");
    setImage("");
    setCaptionEn("");
    setCaptionId("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    onStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "memories");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setImage(data.url);
        onStatus({ type: "success", text: "Foto memory berhasil diunggah!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal mengunggah foto" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat upload" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onStatus({ type: "error", text: "Judul memory wajib diisi!" });
      return;
    }

    setIsSubmitting(true);
    onStatus(null);

    const payload = {
      id: editingId ?? undefined,
      title: title.trim(),
      date: date.trim() || getShortDate(),
      location: location.trim(),
      category: category.trim() || "Moment",
      image: image.trim() || null,
      captionEn: captionEn.trim(),
      captionId: captionId.trim(),
    };

    try {
      const isEdit = editingId !== null;
      const res = await fetch("/api/memories", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({
          type: "success",
          text: isEdit ? "Memory berhasil diperbarui!" : "Memory baru berhasil ditambahkan!",
        });
        resetForm();
        if (isEdit) setActiveTab("manage");
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menyimpan memory" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menyimpan memory" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (item: MemoryItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date || "");
    setLocation(item.location || "");
    setCategory(item.category || "Moment");
    setImage(item.image || "");
    setCaptionEn(item.captionEn || "");
    setCaptionId(item.captionId || "");
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus memory ini?")) return;
    try {
      const res = await fetch(`/api/memories?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({ type: "success", text: "Memory berhasil dihapus!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menghapus memory" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menghapus memory" });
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
          {editingId ? "Edit Memory" : "Tambah Memory Baru"}
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "manage" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          Kelola Memory ({items.length})
        </button>
      </div>

      {activeTab === "create" && (
        <div className={styles.createGrid}>
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>
              {editingId ? `Edit Memory #${editingId}` : "Form Tambah Memory"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="memTitle">Judul Memory *</label>
                <input
                  id="memTitle"
                  type="text"
                  className={styles.input}
                  placeholder="Contoh: Malam di Baturraden..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="memDate">Tanggal</label>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <input
                      id="memDate"
                      type="text"
                      className={styles.input}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => setDate(getShortDate())}
                      style={{ whiteSpace: "nowrap" }}
                    >
                      Hari Ini
                    </button>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="memCategory">Kategori</label>
                  <select
                    id="memCategory"
                    className={styles.select}
                    value={CATEGORY_PRESETS.includes(category) ? category : "Moment"}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORY_PRESETS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="memLocation">Lokasi (Opsional)</label>
                <input
                  id="memLocation"
                  type="text"
                  className={styles.input}
                  placeholder="Contoh: Purwokerto, Indonesia"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Foto Memory (Opsional)</label>
                <div className={styles.uploadBox}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className={styles.fileInput}
                    accept="image/*"
                    onChange={handleImageUpload}
                  />
                  <div className={styles.uploadTrigger} onClick={() => fileInputRef.current?.click()}>
                    {isUploading ? "Mengunggah foto..." : "Klik untuk Upload Foto Memory"}
                  </div>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="https://... atau /images/memories/..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                  />
                </div>

                {image && (
                  <div className={styles.imagePreview}>
                    <img src={image} alt="Memory Preview" />
                    <button type="button" className={styles.removeImageBtn} onClick={() => setImage("")} title="Hapus Foto">
                      ✕
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="memCaptionId">Cerita / Caption (ID)</label>
                <textarea
                  id="memCaptionId"
                  className={styles.textarea}
                  placeholder="Ceritakan kenangan ini dalam Bahasa Indonesia..."
                  value={captionId}
                  onChange={(e) => setCaptionId(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="memCaptionEn">Cerita / Caption (EN)</label>
                <textarea
                  id="memCaptionEn"
                  className={styles.textarea}
                  placeholder="Write this memory story in English..."
                  value={captionEn}
                  onChange={(e) => setCaptionEn(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "1.5rem" }}>
                <button type="submit" className={styles.primaryBtn} disabled={isSubmitting || isUploading}>
                  {isSubmitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Memory"}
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
              <span>Live Memory Preview</span>
            </div>

            <div className={styles.previewCardBox}>
              <div className={styles.previewCardHeader}>
                <span>{title || "Judul Memory"}</span>
                <span className={styles.miniTag} style={{ color: "#00bbfa" }}>
                  {category || "Moment"}
                </span>
              </div>
              {image && (
                <div style={{ width: "100%", aspectRatio: "16 / 10", overflow: "hidden", background: "#0b0b0f" }}>
                  <img
                    src={image}
                    alt={title || "Preview"}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
              )}
              <div className={styles.previewCardBody}>
                <div style={{ fontSize: "0.75rem", color: "#71717a" }}>
                  {date || "Tanggal"} {location ? `· ${location}` : ""}
                </div>
                <p style={{ fontSize: "0.82rem", color: "#a1a1aa", lineHeight: 1.6, margin: 0 }}>
                  {captionId || captionEn || "Cerita atau caption memory akan muncul di sini."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "manage" && (
        <div className={styles.manageList}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>Belum ada memory yang tersimpan.</div>
          ) : (
            items.map((item) => (
              <div key={item.id} className={styles.feedItemRow}>
                {item.image ? (
                  <img src={item.image} alt={item.title} className={styles.rowThumb} />
                ) : (
                  <div className={styles.rowThumb}>MEM</div>
                )}
                <div className={styles.feedItemInfo}>
                  <div className={styles.feedItemHeader}>
                    <span style={{ color: "#00bbfa", fontSize: "0.8rem", fontWeight: "bold" }}>#{item.id}</span>
                    <h3 className={styles.feedItemTitle}>{item.title}</h3>
                    <span className={styles.miniTag}>{item.category}</span>
                    <span className={styles.feedItemDate}>{item.date}</span>
                  </div>
                  <div className={styles.feedItemSnippet}>
                    {item.location ? `[${item.location}] ` : ""}
                    {item.captionId || item.captionEn || "(Tanpa caption)"}
                  </div>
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

