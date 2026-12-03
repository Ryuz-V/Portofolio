"use client";

import React, { useState, useRef } from "react";
import styles from "../admin.module.css";
import type { Project } from "@/components/Code/Code";

interface ProjectManagerProps {
  items: Project[];
  mutate: () => Promise<unknown>;
  onStatus: (status: { type: "success" | "error"; text: string } | null) => void;
}

export default function ProjectManager({ items, mutate, onStatus }: ProjectManagerProps) {
  const [activeTab, setActiveTab] = useState<"create" | "manage">("create");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [tag, setTag] = useState("Website");
  const [color, setColor] = useState("#00bbfa");
  const [type, setType] = useState<"preview" | "code">("preview");
  const [thumbnail, setThumbnail] = useState("");
  const [code, setCode] = useState("");
  const [codeLanguage, setCodeLanguage] = useState("ts");
  const [tagsText, setTagsText] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descId, setDescId] = useState("");
  const [commentEn, setCommentEn] = useState("");
  const [commentId, setCommentId] = useState("");
  const [repo, setRepo] = useState("");
  const [docs, setDocs] = useState("N/A");
  const [ghLanguage, setGhLanguage] = useState("");
  const [commits, setCommits] = useState("N/A");
  const [stargazers, setStargazers] = useState("N/A");
  const [created, setCreated] = useState("N/A");
  const [liveDemoUrl, setLiveDemoUrl] = useState("");

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSubtitle("");
    setTag("Website");
    setColor("#00bbfa");
    setType("preview");
    setThumbnail("");
    setCode("");
    setCodeLanguage("ts");
    setTagsText("");
    setDescEn("");
    setDescId("");
    setCommentEn("");
    setCommentId("");
    setRepo("");
    setDocs("N/A");
    setGhLanguage("");
    setCommits("N/A");
    setStargazers("N/A");
    setCreated("N/A");
    setLiveDemoUrl("");
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    onStatus(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", "projects");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok && data.url) {
        setThumbnail(data.url);
        onStatus({ type: "success", text: "Thumbnail project berhasil diunggah!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal mengunggah media" });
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
      onStatus({ type: "error", text: "Nama project wajib diisi!" });
      return;
    }

    const parsedTags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    onStatus(null);

    const payload = {
      id: editingId || undefined,
      name: name.trim(),
      subtitle: subtitle.trim(),
      tag: tag.trim() || "Website",
      color: color.trim() || "#00bbfa",
      type,
      thumbnail: thumbnail.trim(),
      code: type === "code" ? code : undefined,
      language: type === "code" ? codeLanguage : undefined,
      tags: parsedTags.length > 0 ? parsedTags : [tag.trim() || "Website"],
      description: {
        EN: descEn.trim(),
        ID: descId.trim(),
      },
      personalComment: {
        EN: commentEn.trim(),
        ID: commentId.trim(),
      },
      github: {
        repo: repo.trim() || "N/A",
        docs: docs.trim() || "N/A",
        language: ghLanguage.trim() || "N/A",
        commits: commits.trim() || "N/A",
        stargazers: stargazers.trim() || "N/A",
        created: created.trim() || "N/A",
      },
      liveDemoUrl: liveDemoUrl.trim() || undefined,
    };

    try {
      const isEdit = editingId !== null;
      const res = await fetch("/api/projects", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({
          type: "success",
          text: isEdit ? "Project berhasil diperbarui!" : "Project baru berhasil ditambahkan!",
        });
        resetForm();
        if (isEdit) setActiveTab("manage");
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menyimpan project" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menyimpan project" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (project: Project) => {
    setEditingId(project.id);
    setName(project.name);
    setSubtitle(project.subtitle || "");
    setTag(project.tag || "Website");
    setColor(project.color || "#00bbfa");
    setType(project.type === "code" ? "code" : "preview");
    setThumbnail(project.thumbnail || "");
    setCode(project.code || "");
    setCodeLanguage(project.language || "ts");
    setTagsText((project.tags || []).join(", "));
    setDescEn(project.description?.EN || "");
    setDescId(project.description?.ID || "");
    setCommentEn(project.personalComment?.EN || "");
    setCommentId(project.personalComment?.ID || "");
    setRepo(project.github?.repo || "");
    setDocs(project.github?.docs || "N/A");
    setGhLanguage(project.github?.language || "");
    setCommits(project.github?.commits || "N/A");
    setStargazers(project.github?.stargazers || "N/A");
    setCreated(project.github?.created || "N/A");
    setLiveDemoUrl(project.liveDemoUrl || "");
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus project ini dari portofolio?")) return;
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        await mutate();
        onStatus({ type: "success", text: "Project berhasil dihapus!" });
      } else {
        onStatus({ type: "error", text: data.error || "Gagal menghapus project" });
      }
    } catch {
      onStatus({ type: "error", text: "Terjadi kesalahan saat menghapus project" });
    }
  };

  const isVideo = /\.(mp4|webm|ogg)$/i.test(thumbnail);

  return (
    <>
      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "create" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("create")}
        >
          {editingId ? "Edit Project" : "Tambah Project Baru"}
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${activeTab === "manage" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("manage")}
        >
          Kelola Project ({items.length})
        </button>
      </div>

      {activeTab === "create" && (
        <div className={styles.createGrid}>
          <div className={styles.formCard}>
            <h2 className={styles.formTitle}>
              {editingId ? `Edit Project (${editingId})` : "Form Tambah Project"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projName">Nama Project *</label>
                  <input
                    id="projName"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: Lacelux"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="projSubtitle">Subtitle</label>
                  <input
                    id="projSubtitle"
                    type="text"
                    className={styles.input}
                    placeholder="Contoh: Shoe Store Website"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projTag">Kategori / Tag Utama</label>
                  <input
                    id="projTag"
                    type="text"
                    className={styles.input}
                    placeholder="Website / Automation / Utility"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="projColor">Warna Judul</label>
                  <div className={styles.colorRow}>
                    <input
                      type="color"
                      className={styles.colorSwatchInput}
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      aria-label="Color Picker"
                    />
                    <input
                      id="projColor"
                      type="text"
                      className={styles.input}
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projType">Tipe Kartu</label>
                  <select
                    id="projType"
                    className={styles.select}
                    value={type}
                    onChange={(e) => setType(e.target.value === "code" ? "code" : "preview")}
                  >
                    <option value="preview">Preview Gambar / Video</option>
                    <option value="code">Snippet Kode</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="projTags">Tags (pisahkan dengan koma)</label>
                  <input
                    id="projTags"
                    type="text"
                    className={styles.input}
                    placeholder="Website, Next.js, TypeScript"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Thumbnail Gambar atau Video (MP4/WebM)</label>
                <div className={styles.uploadBox}>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className={styles.fileInput}
                    accept="image/*,video/*"
                    onChange={handleMediaUpload}
                  />
                  <div className={styles.uploadTrigger} onClick={() => fileInputRef.current?.click()}>
                    {isUploading ? "Mengunggah media..." : "Klik untuk Upload Gambar / Video Thumbnail"}
                  </div>
                  <input
                    type="text"
                    className={styles.input}
                    placeholder="https://... atau /images/projects/..."
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                  />
                </div>
              </div>

              {type === "code" && (
                <>
                  <div className={styles.formGroup}>
                    <label htmlFor="projCodeLang">Bahasa Snippet</label>
                    <select
                      id="projCodeLang"
                      className={styles.select}
                      value={codeLanguage}
                      onChange={(e) => setCodeLanguage(e.target.value)}
                    >
                      <option value="ts">TypeScript / JavaScript</option>
                      <option value="py">Python</option>
                      <option value="go">Go</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label htmlFor="projCode">Potongan Kode</label>
                    <textarea
                      id="projCode"
                      className={styles.textarea}
                      style={{ fontFamily: "monospace" }}
                      placeholder="const hello = 'world';"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                    />
                  </div>
                </>
              )}

              <div className={styles.subHeading}>Deskripsi & Catatan</div>

              <div className={styles.formGroup}>
                <label htmlFor="projDescEn">Deskripsi (EN)</label>
                <textarea
                  id="projDescEn"
                  className={styles.textarea}
                  placeholder="Project description in English..."
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="projDescId">Deskripsi (ID)</label>
                <textarea
                  id="projDescId"
                  className={styles.textarea}
                  placeholder="Deskripsi project dalam Bahasa Indonesia..."
                  value={descId}
                  onChange={(e) => setDescId(e.target.value)}
                />
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projCommentEn">Personal Comment (EN)</label>
                  <textarea
                    id="projCommentEn"
                    className={styles.textarea}
                    style={{ minHeight: "90px" }}
                    placeholder="Why you built it..."
                    value={commentEn}
                    onChange={(e) => setCommentEn(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="projCommentId">Personal Comment (ID)</label>
                  <textarea
                    id="projCommentId"
                    className={styles.textarea}
                    style={{ minHeight: "90px" }}
                    placeholder="Komentar pribadi..."
                    value={commentId}
                    onChange={(e) => setCommentId(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.subHeading}>Detail GitHub & Live Demo</div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projRepo">Repository GitHub</label>
                  <input
                    id="projRepo"
                    type="text"
                    className={styles.input}
                    placeholder="https://github.com/Ryuz-V/repo"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="projGhLang">Tech Stack / Language</label>
                  <input
                    id="projGhLang"
                    type="text"
                    className={styles.input}
                    placeholder="TypeScript, Next.js, CSS"
                    value={ghLanguage}
                    onChange={(e) => setGhLanguage(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projDemo">Live Demo URL (Opsional)</label>
                  <input
                    id="projDemo"
                    type="text"
                    className={styles.input}
                    placeholder="https://your-demo.vercel.app"
                    value={liveDemoUrl}
                    onChange={(e) => setLiveDemoUrl(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="projDocs">Documentation</label>
                  <input
                    id="projDocs"
                    type="text"
                    className={styles.input}
                    value={docs}
                    onChange={(e) => setDocs(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.formRow2}>
                <div className={styles.formGroup}>
                  <label htmlFor="projCommits">Commits</label>
                  <input id="projCommits" type="text" className={styles.input} value={commits} onChange={(e) => setCommits(e.target.value)} />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="projStars">Stargazers</label>
                  <input id="projStars" type="text" className={styles.input} value={stargazers} onChange={(e) => setStargazers(e.target.value)} />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="projCreated">Created</label>
                <input
                  id="projCreated"
                  type="text"
                  className={styles.input}
                  placeholder="Contoh: Nov 2026 atau N/A"
                  value={created}
                  onChange={(e) => setCreated(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: "10px", marginTop: "1.5rem" }}>
                <button type="submit" className={styles.primaryBtn} disabled={isSubmitting || isUploading}>
                  {isSubmitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Project"}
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
              <span>Live Project Card Preview</span>
            </div>
            <div className={styles.previewCardBox}>
              <div className={styles.previewCardHeader} style={{ justifyContent: "flex-start" }}>
                <span style={{ color: color || "#00bbfa", fontWeight: 700 }}>{name || "Nama Project"}</span>
                <span style={{ color: "#52525b" }}>·</span>
                <span style={{ color: "#a1a1aa", fontWeight: 500 }}>{subtitle || "Subtitle"}</span>
                <span style={{ color: "#52525b" }}>/</span>
                <span style={{ color: "#71717a", fontSize: "0.75rem" }}>{tag || "Website"}</span>
              </div>
              <div style={{ background: "#0c0c10", minHeight: "200px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {type === "code" ? (
                  <pre style={{ width: "100%", padding: "1rem", margin: 0, fontSize: "0.78rem", color: "#d4d4d8", overflowX: "auto" }}>
                    {code || "// Code snippet preview"}
                  </pre>
                ) : thumbnail ? (
                  isVideo ? (
                    <video src={thumbnail} autoPlay loop muted playsInline style={{ width: "100%", maxHeight: "240px", objectFit: "cover" }} />
                  ) : (
                    <img src={thumbnail} alt={name || "Preview"} style={{ width: "100%", maxHeight: "240px", objectFit: "cover", display: "block" }} />
                  )
                ) : (
                  <span style={{ color: "#71717a", fontSize: "0.8rem" }}>Thumbnail project akan tampil di sini</span>
                )}
              </div>
              <div className={styles.previewCardBody}>
                <p style={{ fontSize: "0.8rem", color: "#a1a1aa", margin: 0, lineHeight: 1.55 }}>
                  {descId || descEn || "Deskripsi project akan muncul di halaman detail."}
                </p>
                {tagsText.trim() && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {tagsText
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .map((t) => (
                        <span key={t} className={styles.miniTag}>
                          {t}
                        </span>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "manage" && (
        <div className={styles.manageList}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>Belum ada project.</div>
          ) : (
            items.map((proj) => {
              const video = /\.(mp4|webm|ogg)$/i.test(proj.thumbnail || "");
              return (
                <div key={proj.id} className={styles.feedItemRow}>
                  {proj.thumbnail && !video ? (
                    <img src={proj.thumbnail} alt={proj.name} className={styles.rowThumb} />
                  ) : (
                    <div className={styles.rowThumb} style={{ color: proj.color }}>
                      {video ? "VID" : "CODE"}
                    </div>
                  )}
                  <div className={styles.feedItemInfo}>
                    <div className={styles.feedItemHeader}>
                      <h3 className={styles.feedItemTitle} style={{ color: proj.color }}>
                        {proj.name}
                      </h3>
                      <span className={styles.miniTag}>{proj.tag}</span>
                      <span className={styles.feedItemDate}>{proj.subtitle}</span>
                    </div>
                    <div className={styles.feedItemSnippet}>
                      {proj.description?.ID || proj.description?.EN || proj.github?.language || "(Tanpa deskripsi)"}
                    </div>
                  </div>
                  <div className={styles.feedItemActions}>
                    <button type="button" className={styles.secondaryBtn} onClick={() => handleStartEdit(proj)}>
                      Edit
                    </button>
                    <button type="button" className={styles.dangerBtn} onClick={() => handleDelete(proj.id)}>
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

