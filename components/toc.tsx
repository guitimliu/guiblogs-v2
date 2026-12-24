"use client";

import { useEffect, useState } from "react";
import type { TocEntry } from "@/content-collections";

export function Toc({ entries }: { entries: TocEntry[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const headings = entries
      .map((entry) => document.getElementById(entry.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (observed) => {
        const visible = observed.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "0% 0% -70% 0%" },
    );
    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <nav
      aria-label="目錄"
      className="enter-up mb-10 rounded-field border border-ink bg-paper/60 px-5 py-4 [--enter-delay:100ms]"
    >
      <p className="mb-3 text-h6">目錄</p>
      <ul className="space-y-1.5 text-caption">
        {entries.map((entry) => (
          <li key={entry.id} className={entry.depth === 3 ? "pl-4" : ""}>
            <a
              href={`#${entry.id}`}
              className={
                activeId === entry.id
                  ? "text-ink underline underline-offset-4"
                  : "text-ink-muted transition-colors hover:text-ink"
              }
            >
              {entry.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
