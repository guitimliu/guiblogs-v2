"use client";

import { useEffect, useRef } from "react";

/**
 * The two colour clouds behind the page. They drift a little as the page
 * scrolls (parallax), capped so they never leave their corner.
 */
export function BackgroundBlobs() {
  const one = useRef<HTMLImageElement>(null);
  const two = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = Math.min(window.scrollY / 1600, 1);
      const shift = 144 * progress;
      if (one.current) one.current.style.transform = `translate3d(0, ${shift}px, 0)`;
      if (two.current) two.current.style.transform = `translate3d(0, ${-shift}px, 0)`;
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
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={one}
        src="/backgroundOne.svg"
        alt=""
        className="absolute left-0 top-0 h-[555px] w-[333px] max-w-none opacity-60 will-change-transform lg:-left-[200px] lg:-top-[72px] lg:h-[999px] lg:w-[777px]"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={two}
        src="/backgroundTwo.svg"
        alt=""
        className="absolute -bottom-[72px] right-0 h-[555px] w-[333px] max-w-none opacity-50 will-change-transform lg:-bottom-[144px] lg:h-[999px] lg:w-[777px]"
      />
    </div>
  );
}
