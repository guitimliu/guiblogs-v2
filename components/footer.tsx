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
    <footer className="relative bg-paper px-3 py-10 text-center lg:px-[60px] lg:py-0 lg:text-left">
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-between lg:border-b-2 lg:border-ink lg:pb-6 lg:pt-[60px]">
        <SiteTitle align="center-until-lg" />
        <nav
          aria-label="站內導覽"
          className="w-full border-y-2 border-ink py-4 lg:w-auto lg:border-0 lg:py-0"
        >
          <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2">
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
        </nav>
      </div>
      <div className="mt-6 flex flex-col items-center gap-10 lg:mt-0 lg:flex-row-reverse lg:justify-between lg:pb-[60px] lg:pt-6">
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
