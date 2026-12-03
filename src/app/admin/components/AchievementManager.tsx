"use client";

import React, { useState, useRef } from "react";
import styles from "../admin.module.css";
import type { Achievement } from "@/components/Achievements/Achievements";

interface AchievementManagerProps {
  items: Achievement[];
  mutate: () => Promise<unknown>;
  onStatus: (status: { type: "success" | "error"; text: string } | null) => void;
}

const getShortDate = () =>
  new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function AchievementManager({ items, mutate, onStatus }: AchievementManagerProps) {
  const [activeTab, setActiveTab] = useState<"create" | "manage">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(getShortDate());
  const [image, setImage] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [location, setLocation] = useState("");
  const [role, setRole] = useState("Participant");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("N/A");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionId, setDescriptionId] = useState("");
  const [documentation, setDocumentation] = useState<string[]>([]);
  const [docUrlInput, setDocUrlInput] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDate(getShortDate());
    setImage("");
    setOrganizer("");
    setLocation("");
    setRole("Participant");
    setTopic("");
    setDuration("N/A");
    setDescriptionEn("");
    setDescriptionId("");
    setDocumentation([]);
    setDocUrlInput("");
  };

  const handleCertUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    onStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "achievements");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setImage(data.url);
        onStatus({ type: "success", text: "File sertifikat berhasil diunggah!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal mengunggah file sertifikat" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat mengunggah file" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingDoc(true);
    onStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "achievements");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setDocumentation((prev) => [...prev, data.url]);
        onStatus({ type: "success", text: "Foto dokumentasi berhasil ditambahkan!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal mengunggah dokumentasi" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat upload dokumentasi" });
    } finally {
      setIsUploadingDoc(false);
    }
  };

  const handleAddDocUrl = () => {
    const trimmed = docUrlInput.trim();
    if (!trimmed) return;
    setDocumentation((prev) => [...prev, trimmed]);
    setDocUrlInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onStatus({ type: "error", text: "Judul sertifikat wajib diisi!" });
      return;
    }
    if (!image.trim()) {
      onStatus({ type: "error", text: "File atau URL gambar/PDF sertifikat wajib diisi!" });
      return;
    }

    setIsSubmitting(true);
    onStatus(null);

    const payload = {
      id: editingId || undefined,
      title: title.trim(),
      date: date.trim() || "N/A",
      image: image.trim(),
      organizer: organizer.trim() || "N/A",
      location: location.trim() || "N/A",
      role: role.trim() || "Participant",
      topic: topic.trim() || "N/A",
      duration: duration.trim() || "N/A",
      descriptionEn: descriptionEn.trim(),
      descriptionId: descriptionId.trim(),
      documentation,
    };

    try {
      const isEdit = editingId !== null;
      const res = await fetch("/api/achievements", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({
          type: "success",
          text: isEdit ? "Sertifikat berhasil diperbarui!" : "Sertifikat baru berhasil ditambahkan!",
        });
        resetForm();
        if (isEdit) setActiveTab("manage");
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menyimpan sertifikat" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menyimpan sertifikat" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (item: Achievement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDate(item.date || "");
    setImage(item.image || "");
    setOrganizer(item.organizer || "");
    setLocation(item.location || "");
    setRole(item.role || "Participant");
    setTopic(item.topic || "");
    setDuration(item.duration || "N/A");
    setDescriptionEn(item.descriptionEn || "");
    setDescriptionId(item.descriptionId || "");
    setDocumentation(item.documentation || []);
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus sertifikat ini dari portofolio?")) return;
    try {
      const res = await fetch(`/api/achievements?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({ type: "success", text: "Sertifikat berhasil dihapus!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menghapus sertifikat" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menghapus sertifikat" });
    }
  };

  const isPdfFile = image.toLowerCase().endsWith(".pdf");

  return (
    <>
      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "create" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("create")}
        >
          {editingId ? "Edit Sertifikat" : "Tambah Sertifikat Baru"}
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "manage" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          Kelola Sertifikat ({items.length})
        </button>
      </div>

      {activeTab === "create" && (
        <div className={styles.createGrid}>
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>
              {editingId ? `Edit Sertifikat (${editingId})` : "Form Tambah Sertifikat"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label htmlFor="certTitle">Judul Sertifikat *</label>
                <input
                  id="certTitle"
                  type="text"
                  className={styles.input}
                  placeholder="Contoh: AWS Cloud Practitioner Essentials"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="certDate">Tanggal</label>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <input
                      id="certDate"
                      type="text"
                      className={styles.input}
                      placeholder="Contoh: Oct 27 2025"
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
                  <label htmlFor="certOrganizer">Penyelenggara</label>
                  <input
                    id="certOrganizer"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: Microsoft, Dicoding"
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="certLocation">Lokasi / Platform</label>
                  <input
                    id="certLocation"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: Online [Zoom]"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="certRole">Peran (Role)</label>
                  <input
                    id="certRole"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: Participant / Winner"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="certTopic">Topik</label>
                  <input
                    id="certTopic"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: AI, Web Development"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="certDuration">Durasi</label>
                  <input
                    id="certDuration"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: 2 H atau N/A"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>File Sertifikat (PDF atau Gambar) *</label>
                <div className={styles.uploadBox}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className={styles.fileInput}
                    accept="image/*,application/pdf"
                    onChange={handleCertUpload}
                  />
                  <div className={styles.uploadTrigger} onClick={() => fileInputRef.current?.click()}>
                    {isUploading ? "Mengunggah file..." : "Klik untuk Upload PDF atau Gambar Sertifikat"}
                  </div>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="/file/cer_8.pdf atau /images/cer_5.png"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="certDescEn">Deskripsi (EN)</label>
                <textarea
                  id="certDescEn"
                  className={styles.textarea}
                  placeholder="English description..."
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="certDescId">Deskripsi (ID)</label>
                <textarea
                  id="certDescId"
                  className={styles.textarea}
                  placeholder="Deskripsi dalam Bahasa Indonesia..."
                  value={descriptionId}
                  onChange={(e) => setDescriptionId(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Foto Dokumentasi Tambahan (Opsional)</label>
                <div className={styles.uploadBox}>
                  <input
                    type="file"
                    ref={docInputRef}
                    className={styles.fileInput}
                    accept="image/*"
                    onChange={handleDocUpload}
                  />
                  <div className={styles.uploadTrigger} onClick={() => docInputRef.current?.click()}>
                    {isUploadingDoc ? "Mengunggah foto..." : "Upload Foto Dokumentasi"}
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Atau paste URL gambar dokumentasi..."
                      value={docUrlInput}
                      onChange={(e) => setDocUrlInput(e.target.value)}
                    />
                    <button type="button" className={styles.secondaryBtn} onClick={handleAddDocUrl}>
                      Tambah
                    </button>
                  </div>
                </div>
                {documentation.length > 0 && (
                  <div className={styles.docList}>
                    {documentation.map((url, idx) => (
                      <div key={`${url}-${idx}`} className={styles.docListItem}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{url}</span>
                        <button
                          type="button"
                          className={styles.dangerBtn}
                          onClick={() => setDocumentation((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "1.5rem" }}>
                <button type="submit" className={styles.primaryBtn} disabled={isSubmitting || isUploading || isUploadingDoc}>
                  {isSubmitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Sertifikat"}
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
              <span>Live Certificate Preview</span>
            </div>
            <div className={styles.previewCardBox}>
              <div className={styles.previewCardHeader}>
                <span>{title || "Judul Sertifikat"}</span>
                <span className={styles.miniTag}>{date || "Date"}</span>
              </div>
              <div className={styles.previewCardBody}>
                {image ? (
                  isPdfFile ? (
                    <div
                      style={{
                        height: "200px",
                        background: "#1b1b22",
                        border: "1px solid rgba(255,255,255,0.08)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.4rem",
                        color: "#d4d4d8",
                      }}
                    >
                      <span className={styles.miniTag}>PDF DOCUMENT</span>
                      <span style={{ fontSize: "0.8rem", color: "#a1a1aa" }}>{image.split("/").pop()}</span>
                    </div>
                  ) : (
                    <img
                      src={image}
                      alt={title || "Certificate Preview"}
                      style={{ width: "100%", maxHeight: "260px", objectFit: "contain", background: "#fff" }}
                    />
                  )
                ) : (
                  <div style={{ padding: "2.5rem 1rem", textAlign: "center", color: "#71717a", fontSize: "0.82rem", border: "1px dashed rgba(255,255,255,0.1)" }}>
                    Preview gambar / PDF sertifikat akan tampil di sini
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", fontSize: "0.78rem", color: "#a1a1aa" }}>
                  <div>Organizer: <strong style={{ color: "#e4e4e7" }}>{organizer || "N/A"}</strong></div>
                  <div>Role: <strong style={{ color: "#e4e4e7" }}>{role || "Participant"}</strong></div>
                  <div>Location: <strong style={{ color: "#e4e4e7" }}>{location || "N/A"}</strong></div>
                  <div>Topic: <strong style={{ color: "#e4e4e7" }}>{topic || "N/A"}</strong></div>
                </div>
                {(descriptionId || descriptionEn) && (
                  <p style={{ fontSize: "0.8rem", color: "#a1a1aa", lineHeight: 1.55, margin: 0 }}>
                    {descriptionId || descriptionEn}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "manage" && (
        <div className={styles.manageList}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>Belum ada sertifikat.</div>
          ) : (
            items.map((item) => {
              const pdf = item.image.toLowerCase().endsWith(".pdf");
              return (
                <div key={item.id} className={styles.feedItemRow}>
                  {pdf ? (
                    <div className={styles.rowThumb}>PDF</div>
                  ) : (
                    <img src={item.image} alt={item.title} className={styles.rowThumb} />
                  )}
                  <div className={styles.feedItemInfo}>
                    <div className={styles.feedItemHeader}>
                      <h3 className={styles.feedItemTitle}>{item.title}</h3>
                      <span className={styles.feedItemDate}>{item.date}</span>
                    </div>
                    <div className={styles.feedItemSnippet}>
                      {item.organizer || "N/A"} · {item.topic || "General"} · {item.location || "N/A"}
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
              );
            })
          )}
        </div>
      )}
    </>
  );
}

