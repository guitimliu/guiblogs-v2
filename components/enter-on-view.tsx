"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    __enterOnView?: boolean;
  }
}

// Where the top of an element has to reach before it plays, as a percentage
// of the viewport height. Override per element: data-enter-on-view="60".
const DEFAULT_LINE = 88;
const IMAGE_WAIT_MS = 500;

/**
 * Plays .enter-up animations (globals.css) when their [data-enter-on-view]
 * block scrolls into view, once. The animation itself is CSS; this only adds
 * data-entered. While the intro curtain is still closed the CSS keeps
 * everything paused, so blocks already on screen start exactly when the
 * curtain opens.
 *
 * With data-enter-images the block first waits (at most IMAGE_WAIT_MS) for
 * its images to decode, so it doesn't fade in around empty frames.
 */
export function EnterOnView() {
  const pathname = usePathname();

  useEffect(() => {
    window.__enterOnView = true;
    const blocks = Array.from(
      document.querySelectorAll<HTMLElement>("[data-enter-on-view]:not([data-entered])"),
    );
    if (!blocks.length) return;

    const observers = new Map<number, IntersectionObserver>();
    const enter = (block: HTMLElement) => {
      observers.forEach((observer) => observer.unobserve(block));
      const mark = () => block.setAttribute("data-entered", "");
      if (!block.hasAttribute("data-enter-images")) return mark();
      const images = Array.from(block.querySelectorAll("img")).map((img) =>
        img.decode().catch(() => {}),
      );
      Promise.race([
        Promise.all(images),
        new Promise((resolve) => setTimeout(resolve, IMAGE_WAIT_MS)),
      ]).then(mark);
    };
    const onIntersect: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) enter(entry.target as HTMLElement);
      });
    };
    // rootMargin pulls the bottom edge of the viewport up to the trigger line.
    // No threshold: a very tall block would never reach a visible ratio.
    blocks.forEach((block) => {
      const line = Number(block.dataset.enterOnView) || DEFAULT_LINE;
      if (!observers.has(line)) {
        observers.set(
          line,
          new IntersectionObserver(onIntersect, { rootMargin: `0px 0px -${100 - line}% 0px` }),
        );
      }
      observers.get(line)!.observe(block);
    });
    return () => observers.forEach((observer) => observer.disconnect());
  }, [pathname]);

  return null;
}
