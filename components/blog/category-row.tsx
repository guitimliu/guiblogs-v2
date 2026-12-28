"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useStuck } from "@/components/ui/use-stuck";

/**
 * The one-line, sideways-scrolling row the category links sit in on small
 * screens. If the current category is further along than the screen is wide,
 * the row opens already scrolled to it. It stops right under the header while
 * the list scrolls, on the same frosted backing as the Works tabs.
 */
export function CategoryRow({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const { ref: bar, stuck } = useStuck<HTMLElement>();
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = row.current;
    const current = el?.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    if (!el || !current) return;
    // scrollLeft rather than scrollIntoView, which may move the page too.
    el.scrollLeft = current.offsetLeft - (el.clientWidth - current.offsetWidth) / 2;
  }, []);

  return (
    <nav
      ref={bar}
      aria-label="文章分類"
      // Runs to both edges of the screen (the page container is 90% wide),
      // so links leave under the edge instead of being cut off short of it.
      className={`sticky top-[68px] z-10 -mx-[5vw] -mt-3 mb-5 py-3 transition-[background-color,backdrop-filter] duration-300 ${
        stuck ? "bg-paper/80 backdrop-blur-sm" : ""
      } ${className}`}
    >
      <ul
        ref={row}
        className="relative flex gap-x-5 overflow-x-auto px-[5vw] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </nav>
  );
}
