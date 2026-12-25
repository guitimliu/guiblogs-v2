"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SEARCH_INPUT_ID } from "@/components/search/search-input-id";
import { Icon } from "@/components/ui/icon";
import { SiteTitle } from "@/components/ui/site-title";
import { site } from "@/lib/site";

export type NavLink = { label: string; href: string; external?: boolean };

const SEARCH_PATH = "/search/";

const mainMenu: NavLink[] = [
  { label: "Works", href: "/works/" },
  { label: "Blog", href: "/blog/" },
  { label: "About", href: "/about/" },
];

export function Header({ socialLinks }: { socialLinks: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);

  // A 1px sentinel at the very top of the page: once it scrolls out of view
  // the page has moved, and the header gets its backdrop. An observer instead
  // of a scroll listener, so nothing runs while the page is just scrolling.
  useEffect(() => {
    if (!sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, []);

  // "/" or ⌘K / Ctrl+K goes to the search page from anywhere, except while
  // typing; already there, it puts the cursor back in the field.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const commandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (!commandK && !slash) return;
      const target = event.target as HTMLElement | null;
      const typing =
        !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (slash && typing) return;
      event.preventDefault();
      setOpen(false);
      const field = document.getElementById(SEARCH_INPUT_ID);
      if (field) field.focus();
      else router.push(SEARCH_PATH);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  // Lock page scroll behind the full-screen menu and close it on Escape.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute left-0 top-0 h-px w-px" />
      <header
        className={`fixed inset-x-0 top-0 z-40 px-3 pt-4 transition-[background-color,backdrop-filter] duration-300 lg:px-10 lg:pt-5 ${
          scrolled ? "bg-paper/80 backdrop-blur-sm" : "bg-transparent"
        }`}
      >
        {/* The rule under the header is its own element so the intro can draw
            it from the left (globals.css, "Opening sequence"); the extra 2px of
            padding stand in for the border it replaces. */}
        <div className="relative mx-auto flex max-w-[1800px] items-center justify-between pb-[18px] lg:pb-[22px]">
          <span aria-hidden className="intro-line absolute inset-x-0 bottom-0 h-0.5 bg-ink" />
          <SiteTitle intro />
          {/* Desktop: the menu, then search. Mobile: search, then the menu button. */}
          <div className="flex items-center gap-4 lg:gap-10 wide:gap-20">
            <nav aria-label="主選單" className="hidden lg:block">
              <ul className="flex items-center gap-10 wide:gap-20">
                {mainMenu.map((item, i) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="link-fill intro-nav block py-2 text-h3"
                      style={{ "--i": i } as React.CSSProperties}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <Link
              href={SEARCH_PATH}
              aria-label="搜尋"
              aria-keyshortcuts="/ Meta+K Control+K"
              // Arrives like the menu labels (the black bar passes over it),
              // as the next one in the row; alone on small screens, where
              // there are no labels before it.
              // Hover is the menu labels' own: the black fill from the left.
              className="link-fill intro-nav -m-1 block p-1 [--i:0] lg:[--i:3]"
            >
              <Icon name="search" className="size-[30px] lg:size-8" />
            </Link>
            <button
              type="button"
              aria-label="開啟選單"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="intro-rise cursor-pointer lg:hidden"
            >
              <Icon name="menu" className="size-[34px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu: white on black, as in the design file. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="選單"
        className={`fixed inset-0 z-50 flex flex-col bg-ink px-3 text-paper transition-[opacity,visibility] duration-300 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex items-center justify-between border-b-2 border-paper pb-4 pt-4">
          <Link href="/" onClick={() => setOpen(false)} className="text-h3">
            {site.title}
          </Link>
          <button
            type="button"
            aria-label="關閉選單"
            onClick={() => setOpen(false)}
            className="cursor-pointer"
          >
            <Icon name="close" className="size-[34px]" />
          </button>
        </div>
        <nav aria-label="主選單" className="flex flex-1 items-center justify-center">
          <ul className="flex flex-col items-center gap-10">
            {mainMenu.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="text-h1 font-normal tracking-[0.03em]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t-2 border-paper py-5">
          {socialLinks.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-h6"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
