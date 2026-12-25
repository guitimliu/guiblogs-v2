import Link from "next/link";
import { site } from "@/lib/site";

// Both lines move with transform only, so the hover never reflows the page.
const line =
  "col-start-1 row-start-1 block whitespace-nowrap transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none";

/**
 * The site name. On hover / keyboard focus it rolls up and the subtitle rolls
 * in from below. The two lines share one grid cell, so the link is always as
 * wide as the longer line and nothing around it shifts.
 */
export function SiteTitle({
  align = "start",
  onClick,
  intro = false,
}: {
  /** Where the lines sit inside the link when their widths differ. */
  align?: "start" | "center-until-lg";
  onClick?: () => void;
  /**
   * Play the hover backwards once when the site opens: the subtitle shows
   * first, then rolls away for the name (globals.css, "Opening sequence").
   */
  intro?: boolean;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={site.title}
      // leading-[1.4] keeps descenders inside the clip box; the negative
      // margin gives back the extra height so the header stays the same size.
      className={`group -my-[0.1em] inline-grid overflow-hidden text-h3 leading-[1.4] ${
        align === "start" ? "justify-items-start" : "justify-items-center lg:justify-items-start"
      }`}
    >
      <span
        className={`${line} ${intro ? "intro-title-main" : ""} group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-y-0`}
      >
        {site.title}
      </span>
      <span
        aria-hidden
        className={`${line} ${intro ? "intro-title-sub" : ""} translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:group-hover:translate-y-full motion-reduce:group-focus-visible:translate-y-full`}
      >
        {site.subtitle}
      </span>
    </Link>
  );
}
