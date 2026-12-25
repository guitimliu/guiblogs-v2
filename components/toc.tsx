"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
import type { TocEntry } from "@/content-collections";

/**
 * Layout for an article with its table of contents. Below 1200px it is a
 * single 760px column and the contents sit wherever they are in the markup.
 * From 1200px (`side`) the contents move into a 200px column on the right
 * and the text gives up a little width to make room (about 685px at 1200,
 * 760 again from ~1290). From 1440px (`wide`) the title column leaves
 * 1076px: 760 + 56 gap + 260. Use it only when there are entries — the
 * other children rely on the Toc holding the second column.
 */
export const TOC_LAYOUT =
  "max-w-[760px] side:grid side:max-w-none side:grid-cols-[minmax(0,760px)_200px] side:gap-x-8 wide:grid-cols-[minmax(0,760px)_minmax(0,1fr)] wide:gap-x-14";

export function Toc({
  entries,
  className = "",
}: {
  entries: TocEntry[];
  className?: string;
}) {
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
      // No box at any size: a 2px rule like the list rows, and the current
      // entry marked the way the Works tabs are. Below 1200px it sits above
      // the text; from there up it takes the second column of TOC_LAYOUT,
      // spans every row and follows the page down (top = the header's
      // height).
      className={`enter-up mb-10 border-t-2 border-ink pt-5 [--enter-delay:100ms] side:sticky side:top-28 side:col-start-2 side:row-start-1 side:row-end-[span_12] side:mb-0 side:max-h-[calc(100vh-9rem)] side:self-start side:overflow-y-auto ${className}`}
    >
      <p className="mb-4 text-h5">目錄</p>
      <ul className="space-y-2 text-body side:text-caption wide:text-body">
        {entries.map((entry) => {
          const active = activeId === entry.id;
          return (
            <li key={entry.id} className={entry.depth === 3 ? "pl-4" : ""}>
              <a
                href={`#${entry.id}`}
                className={`flex items-start transition-colors duration-300 ${
                  active ? "text-ink" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Icon
                  name="arrow-right"
                  className={`-ml-1.5 size-6 shrink-0 ${active ? "" : "text-ink-10"}`}
                />
                {entry.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
