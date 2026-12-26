"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The one-line, sideways-scrolling row the category links sit in on small
 * screens. If the current category is further along than the screen is wide,
 * the row opens already scrolled to it.
 */
export function CategoryRow({ children }: { children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = row.current;
    const current = el?.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    if (!el || !current) return;
    // scrollLeft rather than scrollIntoView, which may move the page too.
    el.scrollLeft = current.offsetLeft - (el.clientWidth - current.offsetWidth) / 2;
  }, []);

  return (
    <ul
      ref={row}
      // Runs to both edges of the screen (the page container is 90% wide),
      // so links leave under the edge instead of being cut off short of it.
      className="relative -mx-[5vw] flex gap-x-5 overflow-x-auto px-[5vw] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {children}
    </ul>
  );
}
