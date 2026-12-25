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
    <div ref={ref} className="relative overflow-hidden">
      {/* Two fills. The grey one fades in at its top edge and out again at
          the bottom, so once the block has settled it grows out of the
          intro's colour clouds and dissolves into the white footer instead
          of meeting either at a hard line. The black one sits on top with a
          clean edge — the block still arrives as a solid black slab — and
          fades away to uncover the grey. */}
      {/* White under the bottom fade: without it the grey would dissolve into
          the page's fixed colour clouds, which the white footer then cuts
          off just as abruptly. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[96px] bg-paper lg:h-[160px]" />
      <div
        aria-hidden
        className="absolute inset-0 bg-surface [mask-image:linear-gradient(to_bottom,transparent,black_96px,black_calc(100%-96px),transparent)] lg:[mask-image:linear-gradient(to_bottom,transparent,black_160px,black_calc(100%-160px),transparent)]"
      />
      <div
        aria-hidden
        className={`absolute inset-0 bg-ink transition-opacity duration-[800ms] ${
          revealed ? "opacity-0" : "opacity-100"
        }`}
      />
      <div
        className={`relative transition-opacity duration-[800ms] ${revealed ? "opacity-100" : "opacity-0"}`}
      >
        {/* The three soft colour clouds behind the blocks, as in the design:
            blue beside Works on the right, yellow half-way down on the left,
            green at the bottom right. Each file already includes its blur,
            so the image box is the cloud plus its halo; the design positions
            are those of the cloud's centre in a 1920px frame. */}
        <div
          aria-hidden
          // Fades out with the grey fill at the bottom, so a cloud that
          // reaches the edge is not sliced off there.
          className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,black_calc(100%-96px),transparent)] lg:[mask-image:linear-gradient(to_bottom,black_calc(100%-160px),transparent)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/decoBlue.svg"
            alt=""
            loading="lazy"
            className="absolute left-[calc(83.7%-302px)] top-[2%] h-[583px] w-[604px] max-w-none lg:left-[calc(83.7%-603px)] lg:top-[53px] lg:h-[1165px] lg:w-[1207px]"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/decoYellow.svg"
            alt=""
            loading="lazy"
            className="absolute left-[calc(15.8%-285px)] top-[42%] h-[552px] w-[571px] max-w-none lg:left-[calc(15.8%-570px)] lg:top-[990px] lg:h-[1103px] lg:w-[1141px]"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/decoGreen.svg"
            alt=""
            loading="lazy"
            className="absolute bottom-0 left-[calc(75.9%-293px)] h-[567px] w-[587px] max-w-none lg:left-[calc(75.9%-586px)] lg:h-[1133px] lg:w-[1173px]"
          />
        </div>
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}
