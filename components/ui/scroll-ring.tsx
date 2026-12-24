"use client";

import { useEffect, useRef } from "react";
import { RING_PATHS } from "@/components/ui/scroll-ring-paths";

/**
 * The "ABOUT+" text ring around a down arrow. Turns clockwise while the page
 * scrolls down and counter-clockwise on the way back up.
 */
export function ScrollRing({
  className = "size-[108px]",
  curtainTarget = false,
}: {
  className?: string;
  /** The intro curtain's ring flies here and opens from it (page-curtain.tsx). */
  curtainTarget?: boolean;
}) {
  const ring = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (ring.current) {
        ring.current.style.transform = `rotate(${window.scrollY * 0.25}deg)`;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden
      data-curtain-target={curtainTarget ? "" : undefined}
      className={`relative text-ink ${className}`}
    >
      <svg
        ref={ring}
        viewBox="0 0 160 160"
        fill="currentColor"
        className="absolute inset-0 size-full will-change-transform"
      >
        {RING_PATHS.map((d) => (
          <path key={d.slice(0, 24)} d={d} />
        ))}
      </svg>
      <svg viewBox="0 0 160 160" fill="currentColor" className="absolute inset-0 size-full">
        <path d="M96.0312 80L80 96.0312L63.9688 80L66.875 77.1875L78.0312 88.3438V63.9688H81.9688V88.3438L93.2188 77.1875L96.0312 80Z" />
      </svg>
    </div>
  );
}
