"use client";

import { useEffect, useRef } from "react";
import { RING_PATHS } from "@/components/ui/scroll-ring-paths";

/**
 * The "ABOUT+" text ring around a down arrow. Turns clockwise while the page
 * scrolls down and counter-clockwise on the way back up.
 *
 * With `to` it is a link that scrolls down to that element; without, it is
 * decoration.
 */
export function ScrollRing({
  className = "size-[108px]",
  curtainTarget = false,
  to,
  label,
}: {
  /** id of the element the ring scrolls to when pressed. */
  to?: string;
  /** What the link says to a screen reader (required with `to`). */
  label?: string;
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

  const rings = (
    <>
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
    </>
  );
  const curtain = curtainTarget ? "" : undefined;

  if (to) {
    return (
      <a
        href={`#${to}`}
        aria-label={label}
        data-curtain-target={curtain}
        className={`relative block text-ink ${className}`}
        // Scrolls there itself (smoothly, and stopping below the header:
        // html's scroll-behavior and scroll-padding-top), so the address
        // doesn't pick up a #hash that a reload would jump to. Without
        // JavaScript it is a plain in-page link.
        onClick={(event) => {
          const target = document.getElementById(to);
          if (!target) return;
          event.preventDefault();
          target.scrollIntoView({ block: "start" });
        }}
      >
        {rings}
      </a>
    );
  }
  return (
    <div aria-hidden data-curtain-target={curtain} className={`relative text-ink ${className}`}>
      {rings}
    </div>
  );
}
