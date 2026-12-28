"use client";

import { usePathname } from "next/navigation";

/**
 * The quiet backdrop of every page but the home page: the grey surface and
 * three soft clouds of the home page's lower half (RevealBlock), laid over
 * the site's vivid clouds (BackgroundBlobs).
 *
 * On the home page the clouds are placed along the height of the block. An
 * inner page can be any length, so here they are fixed to the screen instead
 * and every scroll position has some colour.
 *
 * Lives in the layout, not in the pages: <main> fades out and in on every
 * navigation (globals.css, "Page transitions"), and a backdrop inside it
 * would fade along and let the vivid clouds through. Here it stays put
 * between inner pages and cross-fades to and from the home page.
 */
export function PageBackground() {
  const home = usePathname() === "/";
  // Each file includes its own blur: the image box is the cloud plus its
  // halo, positioned by the cloud's centre.
  const cloud = "absolute max-w-none -translate-x-1/2 -translate-y-1/2";
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-surface transition-opacity duration-[400ms] motion-reduce:transition-none ${
        home ? "opacity-0" : ""
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/decoBlue.svg"
        alt=""
        className={`${cloud} left-[84%] top-[15%] h-[583px] w-[604px] lg:h-[1165px] lg:w-[1207px]`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/decoYellow.svg"
        alt=""
        className={`${cloud} left-[10%] top-[58%] h-[552px] w-[571px] lg:h-[1103px] lg:w-[1141px]`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/decoGreen.svg"
        alt=""
        className={`${cloud} left-[80%] top-[95%] h-[567px] w-[587px] lg:h-[1133px] lg:w-[1173px]`}
      />
    </div>
  );
}
