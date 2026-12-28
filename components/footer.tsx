import Link from "next/link";
import type { NavLink } from "@/components/header";
import { SiteTitle } from "@/components/ui/site-title";
import { site } from "@/lib/site";

const START_YEAR = 2021;

const utilityNav: NavLink[] = [
  { label: "分類", href: "/categories/" },
  { label: "標籤", href: "/tags/" },
  { label: "歸檔", href: "/archives/" },
  { label: "RSS", href: "/feed.xml", external: true },
];

export function Footer({ socialLinks }: { socialLinks: NavLink[] }) {
  const year = new Date().getFullYear();
  return (
    // The rules draw themselves and the two rows rise in behind them, once,
    // when the footer scrolls into view (globals.css, "Enter animations").
    // The footer is short and sits at the very bottom, so its trigger line
    // is lower than the default.
    <footer
      data-enter-on-view="96"
      className="relative bg-paper px-3 py-10 text-center lg:px-[60px] lg:py-0 lg:text-left"
    >
      {/* The page's colour dissolves into the white footer instead of being
          cut off by it. Belongs to the footer, so it stays put while <main>
          fades between pages. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-full -z-10 h-[96px] bg-linear-to-b from-transparent to-paper lg:h-[160px]"
      />
      <div className="relative flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-between lg:pb-[26px] lg:pt-[60px]">
        <div className="enter-up [--enter-delay:100ms]">
          <SiteTitle align="center-until-lg" />
        </div>
        {/* The rules are spans, not borders, so they can be drawn; the
            padding makes up for the 2px a border would take. */}
        <nav aria-label="站內導覽" className="relative w-full py-[18px] lg:static lg:w-auto lg:py-0">
          <span aria-hidden className="enter-line absolute inset-x-0 top-0 h-0.5 bg-ink lg:hidden" />
          <ul className="enter-up flex flex-wrap items-center justify-center gap-x-10 gap-y-2 [--enter-delay:100ms]">
            {utilityNav.map((item) => (
              <li key={item.href}>
                {item.external ? (
                  <a href={item.href} className="link-fill px-0.5 text-h5">
                    {item.label}
                  </a>
                ) : (
                  <Link href={item.href} className="link-fill px-0.5 text-h5">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {/* Under the menu on small screens; from lg it is the rule across
              the whole footer, between the two rows. */}
          <span
            aria-hidden
            className="enter-line absolute inset-x-0 bottom-0 h-0.5 bg-ink [--enter-delay:60ms] lg:[--enter-delay:0ms]"
          />
        </nav>
      </div>
      <div className="enter-up mt-6 flex flex-col items-center gap-10 [--enter-delay:200ms] lg:mt-0 lg:flex-row-reverse lg:justify-between lg:pb-[60px] lg:pt-6">
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 lg:gap-x-10">
          {socialLinks.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-fill px-0.5 text-h6 lg:text-h5"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-h6 lg:text-h5">
          © {START_YEAR} - {year} {site.author}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
