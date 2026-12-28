"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The column the category links sit in under the page title. It follows the
 * page down like a post's contents list (toc.tsx), and scrolls on its own
 * when the categories are taller than the screen. If the current category is
 * further down than that, the column opens already scrolled to it.
 */
export function CategoryColumn({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const column = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = column.current;
    if (!el) return;
    // The column ends at the bottom of the screen: shorter while it still
    // sits under the page title, full height (the CSS max-height) once it
    // has stopped under the header. So its last links are always one wheel
    // turn away, never below the screen.
    const fit = () => {
      const stop = parseFloat(getComputedStyle(el).top) || 0;
      const top = Math.max(el.getBoundingClientRect().top, stop);
      el.style.maxHeight = `max(10rem, calc(100vh - ${Math.round(top)}px - 1rem))`;
    };
    fit();
    const current = el.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    // scrollTop rather than scrollIntoView, which may move the page too.
    if (current) {
      el.scrollTop = current.offsetTop - (el.clientHeight - current.offsetHeight) / 2;
    }
    window.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <nav
      ref={column}
      aria-label="文章分類"
      // Stops at the same height as the Works tabs (top-32). The bottom edge
      // fades out to show there is more; the padding lets the last category
      // scroll clear of the fade.
      className={`sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pb-8 [mask-image:linear-gradient(to_bottom,#000_calc(100%-2rem),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      {/* One after the other, once the page title has turned upright
          (--enter-base is that wait), like the Works tabs. */}
      <ul className="enter-each flex flex-col gap-2 [--enter-base:280ms]">{children}</ul>
    </nav>
  );
}
