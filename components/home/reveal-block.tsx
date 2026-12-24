"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The lower half of the home page. It arrives black and settles to the light
 * grey surface once a third of the viewport has been covered — the same
 * hand-off the 2023 site used between the intro and the blocks.
 */
export function RevealBlock({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      setRevealed(
        reduced || el.getBoundingClientRect().top < window.innerHeight * 0.65,
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden transition-colors duration-[800ms] ${
        revealed ? "bg-surface" : "bg-ink"
      }`}
    >
      <div
        className={`transition-opacity duration-[800ms] ${revealed ? "opacity-100" : "opacity-0"}`}
      >
        {children}
      </div>
    </div>
  );
}
