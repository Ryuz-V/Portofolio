"use client";

import React, { useState } from "react";
import useSWR from "swr";
import styles from "./Memory.module.css";
import initialMemories from "@/data/memories.json";

export interface MemoryItem {
  id: number;
  title: string;
  date: string;
  location: string;
  category: string;
  image: string | null;
  captionEn: string;
  captionId: string;
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Memory() {
  const { data: memories = initialMemories as MemoryItem[] } = useSWR<MemoryItem[]>(
    "/api/memories",
    fetcher,
    {
      fallbackData: initialMemories as MemoryItem[],
      revalidateOnFocus: true,
    }
  );
  const [lang, setLang] = useState<"EN" | "ID">("EN");
  const [selected, setSelected] = useState<MemoryItem | null>(null);

  if (selected) {
    const caption = lang === "EN" ? selected.captionEn || selected.captionId : selected.captionId || selected.captionEn;

    return (
      <div className={styles.wrapper}>
        <div className={styles.topBar}>
          <button type="button" className={styles.backBtn} onClick={() => setSelected(null)}>
            ← Back to Memory
          </button>
          <div className={styles.langToggle}>
            <button
              type="button"
              className={`${styles.langBtn} ${lang === "EN" ? styles.langActive : ""}`}
              onClick={() => setLang("EN")}
            >
              EN
            </button>
            <button
              type="button"
              className={`${styles.langBtn} ${lang === "ID" ? styles.langActive : ""}`}
              onClick={() => setLang("ID")}
            >
              ID
            </button>
          </div>
        </div>

        <div className={styles.detailPanel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>{selected.title}</span>
            <span className={styles.categoryBadge}>{selected.category || "Moment"}</span>
          </div>
          {selected.image && (
            <div className={styles.detailMedia}>
              <img src={selected.image} alt={selected.title} className={styles.detailImg} />
            </div>
          )}
          <div className={styles.detailBody}>
            <div className={styles.metaRow}>
              <span>Date: <strong>{selected.date || "N/A"}</strong></span>
              {selected.location && (
                <span>Location: <strong>{selected.location}</strong></span>
              )}
            </div>
            {caption && <p className={styles.detailCaption}>{caption}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.topBar}>
        <div className={styles.langToggle}>
          <button
            type="button"
            className={`${styles.langBtn} ${lang === "EN" ? styles.langActive : ""}`}
            onClick={() => setLang("EN")}
          >
            EN
          </button>
          <button
            type="button"
            className={`${styles.langBtn} ${lang === "ID" ? styles.langActive : ""}`}
            onClick={() => setLang("ID")}
          >
            ID
          </button>
        </div>
      </div>

      <div className={styles.aboutPanel}>
        <div className={styles.panelHeader}>
          <span className={styles.panelTitle}>Memory Archive</span>
        </div>
        <div className={styles.aboutContent}>
          <p>
            {lang === "EN"
              ? "A curated archive of moments, milestones, and snapshots I want to remember. Click any card to view its full story."
              : "Arsip momen, perjalanan, dan potret pilihan yang ingin saya simpan. Klik kartu mana pun untuk melihat cerita lengkapnya."}
          </p>
        </div>
      </div>

      {memories.length === 0 ? (
        <div className={styles.emptyPanel}>
          <p className={styles.emptyTitle}>[Archive Empty]</p>
          <p className={styles.emptyText}>
            {lang === "EN"
              ? "No memories have been added yet."
              : "Belum ada memory yang ditambahkan."}
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {memories.map((item) => {
            const caption = lang === "EN" ? item.captionEn || item.captionId : item.captionId || item.captionEn;
            return (
              <article key={item.id} className={styles.card} onClick={() => setSelected(item)}>
                <div className={styles.cardHeader}>
                  <span className={styles.cardTitle}>{item.title}</span>
                  <span className={styles.categoryBadge}>{item.category || "Moment"}</span>
                </div>
                {item.image && (
                  <div className={styles.cardMedia}>
                    <img src={item.image} alt={item.title} className={styles.cardImg} />
                  </div>
                )}
                <div className={styles.cardBody}>
                  <div className={styles.cardMeta}>
                    <span>{item.date}</span>
                    {item.location && <span>· {item.location}</span>}
                  </div>
                  {caption && <p className={styles.cardCaption}>{caption}</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

