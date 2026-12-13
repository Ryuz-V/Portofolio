"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar/Navbar";
import Sidebar from "@/components/Sidebar/Sidebar";
import styles from "./AppShell.module.css";

interface AppShellProps {
  sectionId: string;
  children: React.ReactNode;
}

export default function AppShell({ sectionId, children }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Close drawer automatically whenever navigation occurs
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  // Close drawer on Escape and prevent background scroll while open on mobile
  useEffect(() => {
    if (!isSidebarOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsSidebarOpen(false);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSidebarOpen]);

  return (
    <div className={styles.shell}>
      <div className={styles.layoutRow}>
        {isSidebarOpen && (
          <div
            className={styles.backdrop}
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <div
          id="mobile-sidebar-drawer"
          className={`${styles.sidebarContainer} ${isSidebarOpen ? styles.sidebarOpen : ""}`}
        >
          <Sidebar onClose={() => setIsSidebarOpen(false)} />
        </div>

        <div className={styles.contentColumn}>
          <Navbar
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          />

          <main className={styles.mainContent}>
            <section id={sectionId}>{children}</section>
          </main>
        </div>
      </div>
    </div>
  );
}

