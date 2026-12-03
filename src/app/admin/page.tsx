"use client";

import React, { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import styles from "./admin.module.css";
import FeedManager, { type FeedPost } from "./components/FeedManager";
import AchievementManager from "./components/AchievementManager";
import MemoryManager from "./components/MemoryManager";
import ContactManager from "./components/ContactManager";
import ProjectManager from "./components/ProjectManager";
import type { Achievement } from "@/components/Achievements/Achievements";
import type { MemoryItem } from "@/components/Memory/Memory";
import type { SocialLinkItem } from "@/components/Contact/Contact";
import type { Project } from "@/components/Code/Code";

type AdminSection = "feeds" | "achievements" | "memories" | "contacts" | "projects";

const SECTION_META: Record<AdminSection, { label: string; title: string; publicHref: string }> = {
  feeds: { label: "Feed", title: "Feed Console", publicHref: "/" },
  achievements: { label: "Sertifikat", title: "Sertifikat Console", publicHref: "/achievements" },
  memories: { label: "Memory", title: "Memory Console", publicHref: "/memory" },
  contacts: { label: "Contact", title: "Contact Console", publicHref: "/contact" },
  projects: { label: "Project", title: "Project Console", publicHref: "/code" },
};

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function AdminPage() {
  const [activeSection, setActiveSection] = useState<AdminSection>("feeds");
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const { data: feeds = [], mutate: mutateFeeds } = useSWR<FeedPost[]>("/api/feeds", fetcher);
  const { data: achievements = [], mutate: mutateAchievements } = useSWR<Achievement[]>("/api/achievements", fetcher);
  const { data: memories = [], mutate: mutateMemories } = useSWR<MemoryItem[]>("/api/memories", fetcher);
  const { data: contacts = [], mutate: mutateContacts } = useSWR<SocialLinkItem[]>("/api/contacts", fetcher);
  const { data: projects = [], mutate: mutateProjects } = useSWR<Project[]>("/api/projects", fetcher);

  const handleSectionChange = (section: AdminSection) => {
    setActiveSection(section);
    setStatusMessage(null);
  };

  const handleDownloadBackup = () => {
    const dataMap: Record<AdminSection, unknown> = {
      feeds,
      achievements,
      memories,
      contacts,
      projects,
    };
    const data = dataMap[activeSection];
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeSection}-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sectionCounts: Record<AdminSection, number> = {
    feeds: feeds.length,
    achievements: achievements.length,
    memories: memories.length,
    contacts: contacts.length,
    projects: projects.length,
  };

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className={styles.adminWrapper}>
      <div className={styles.container}>
        <header className={styles.dashHeader}>
          <div>
            <h1 className={styles.dashTitle}>{currentMeta.title}</h1>
          </div>

          <div className={styles.headerActions}>
            <Link href={currentMeta.publicHref} className={styles.secondaryBtn}>
              Lihat Halaman
            </Link>
            <button
              type="button"
              onClick={handleDownloadBackup}
              className={styles.secondaryBtn}
              title={`Download Backup ${currentMeta.label} JSON`}
            >
              Backup JSON
            </button>
          </div>
        </header>

        <nav className={styles.sectionNav} aria-label="Kategori Admin">
          {(Object.keys(SECTION_META) as AdminSection[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`${styles.sectionBtn} ${activeSection === key ? styles.activeSection : ""}`}
              onClick={() => handleSectionChange(key)}
            >
              <span>{SECTION_META[key].label}</span>
              <span className={styles.countBadge}>{sectionCounts[key]}</span>
            </button>
          ))}
        </nav>

        {statusMessage && (
          <div className={statusMessage.type === "success" ? styles.successMessage : styles.errorMessage}>
            <span>{statusMessage.text}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              style={{ background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontWeight: "bold" }}
              aria-label="Tutup notifikasi"
            >
              ✕
            </button>
          </div>
        )}

        {activeSection === "feeds" && (
          <FeedManager feeds={feeds} mutate={mutateFeeds} onStatus={setStatusMessage} />
        )}
        {activeSection === "achievements" && (
          <AchievementManager items={achievements} mutate={mutateAchievements} onStatus={setStatusMessage} />
        )}
        {activeSection === "memories" && (
          <MemoryManager items={memories} mutate={mutateMemories} onStatus={setStatusMessage} />
        )}
        {activeSection === "contacts" && (
          <ContactManager items={contacts} mutate={mutateContacts} onStatus={setStatusMessage} />
        )}
        {activeSection === "projects" && (
          <ProjectManager items={projects} mutate={mutateProjects} onStatus={setStatusMessage} />
        )}
      </div>
    </div>
  );
}
