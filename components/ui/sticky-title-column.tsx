"use client";

import type { ReactNode } from "react";
import { useStuck } from "@/components/ui/use-stuck";

/**
 * Section's title column when its controls have to stay in reach
 * (`stickyAside`). Small screens: the whole row (title and controls) stops
 * right under the header (68px), on the same frosted backing as the search
 * field. From lg the column itself stays put and only `aside` sticks, see
 * Section.
 */
export function StickyTitleColumn({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const { ref, stuck } = useStuck<HTMLDivElement>();
  return (
    <div
      ref={ref}
      // The backing runs to both edges of the screen (the page container is
      // 90% wide); the negative margins keep the row where it was.
      className={`${className} transition-[background-color,backdrop-filter] duration-300 max-lg:sticky max-lg:top-[68px] max-lg:z-10 max-lg:-mx-[5vw] max-lg:-my-3 max-lg:px-[5vw] max-lg:py-3 ${
        stuck ? "max-lg:bg-paper/80 max-lg:backdrop-blur-sm" : ""
      }`}
    >
      {children}
    </div>
  );
}
