"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { CURTAIN_RING_PATHS } from "@/components/ui/curtain-ring-paths";

// Keep these in step with the .page-curtain transitions in globals.css.
const FADE_OUT_MS = 150;
const FADE_IN_MS = 350;
const REVEAL_MS = 650;
const TRAVEL_MS = 450;
const TARGET_REVEAL_MS = 750;
// How long past the reveal the opening sequence owns the enter delays.
const OPENING_HOLD_MS = 2400;
const INTRO_MIN_MS = 500;
const INTRO_MAX_MS = 1500;
const NAV_TIMEOUT_MS = 3000;
const SCROLL_AUTO_AFTER_MS = 1000;

type CurtainState = "intro" | "travel" | "idle" | "reveal";

/**
 * Where a [data-curtain-target] will sit once its enter animation has
 * finished: the paused animation still holds it at its starting offset, so
 * take the ancestors' current `translate` back out of the measured box.
 */
function restingRect(target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  let dx = 0;
  let dy = 0;
  for (let node: HTMLElement | null = target; node; node = node.parentElement) {
    const translate = getComputedStyle(node).translate;
    if (!translate || translate === "none") continue;
    const [x = 0, y = 0] = translate.split(" ").map(parseFloat);
    dx += x || 0;
    dy += y || 0;
  }
  return {
    x: rect.left + rect.width / 2 - dx,
    y: rect.top + rect.height / 2 - dy,
    size: rect.width,
  };
}

const trimSlash = (path: string) => path.replace(/\/+$/, "") || "/";

/**
 * The moment the page takes over from the curtain: the target ring spins and
 * coasts to a stop, and anything marked [data-curtain-follow] (the portrait)
 * plays its own settle alongside. Both are CSS, see globals.css.
 */
const handOver = (target: HTMLElement) => {
  target.setAttribute("data-curtain-spin", "");
  document
    .querySelectorAll("[data-curtain-follow]")
    .forEach((node) => node.setAttribute("data-curtain-go", ""));
};

/** The [data-curtain-target] that is actually displayed (one per breakpoint). */
const visibleTarget = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-curtain-target]")).find(
    (node) => node.getClientRects().length > 0,
  );

/**
 * Intro curtain + page transitions.
 *
 * - First visit: the black curtain with the spinning "GUI BLOG×" ring is
 *   server-rendered already covering the page; once the fonts are in (at
 *   least INTRO_MIN_MS, at most INTRO_MAX_MS) a round hole opens from the
 *   centre of the ring and grows until the page is clear.
 * - If the page has a visible [data-curtain-target] (the text ring by the
 *   portrait on the home page), the curtain's ring first flies there, shrinks
 *   to its size, and the hole opens from that spot instead.
 * - In-site navigation: quiet on purpose. Only <main> fades out, the route
 *   changes, and the new <main> fades in; header, footer and background stay
 *   put. Driven by html[data-nav], styled in globals.css. Arriving on a page
 *   with a [data-curtain-target], its ring spins and coasts to a stop exactly
 *   as it does after the intro (same data-curtain-spin rule).
 *
 * The state lives in a data attribute rather than React state: nothing else
 * needs to re-render, and CSS does all the animating.
 */
export function PageCurtain() {
  const el = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const timers = useRef<number[]>([]);
  const manualTimer = useRef(0);
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  const router = useRouter();

  const setState = (state: CurtainState) => {
    if (el.current) el.current.dataset.state = state;
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const open = (ms: number) => {
    // Releases the paused enter animations (globals.css) with the curtain.
    // data-opening keeps the opening sequence's extra wait (--intro-wait) in
    // force until the first screen has arrived; after that, blocks that
    // scroll into view come in without it.
    document.documentElement.dataset.opening = "";
    later(() => delete document.documentElement.dataset.opening, ms + OPENING_HOLD_MS);
    delete document.documentElement.dataset.intro;
    setState("reveal");
    later(() => setState("idle"), ms + 50);
  };
  const reveal = () => {
    const curtain = el.current;
    const ring = curtain?.querySelector<HTMLElement>(".page-curtain-ring");
    const target = visibleTarget();
    if (!curtain || !ring || !target) return open(REVEAL_MS);

    const to = restingRect(target);
    const box = curtain.getBoundingClientRect();
    const half = to.size / 2;
    const onScreen =
      to.x - half >= 0 && to.x + half <= box.width && to.y - half >= 0 && to.y + half <= box.height;
    // Scrolled away from it (restored scroll position): open from the centre.
    if (!onScreen) return open(REVEAL_MS);

    curtain.style.setProperty("--curtain-x", `${to.x - (box.left + box.width / 2)}px`);
    curtain.style.setProperty("--curtain-y", `${to.y - (box.top + box.height / 2)}px`);
    // offsetWidth, not the bounding box: the spinning SVG inside would inflate it.
    curtain.style.setProperty("--curtain-scale", String(to.size / ring.offsetWidth));
    curtain.dataset.origin = "target";
    // Let the block holding the target settle under the curtain while the
    // ring is on its way, so the two rings line up when the hole opens.
    target.closest<HTMLElement>(".enter-up")?.setAttribute("data-curtain-early", "");
    setState("travel");
    later(() => {
      // The page's own ring picks up the spin and coasts to a stop.
      handOver(target);
      open(TARGET_REVEAL_MS);
    }, TRAVEL_MS);
  };
  const fadeIn = () => {
    pending.current = false;
    document.documentElement.dataset.nav = "in";
    later(() => {
      // A newer navigation may have started fading out in the meantime.
      if (!pending.current) delete document.documentElement.dataset.nav;
    }, FADE_IN_MS + 50);
  };

  // Intro: hold until the web fonts are ready so the text doesn't jump.
  useEffect(() => {
    // Full page load from inside the site: no intro (see app/layout.tsx).
    if (document.documentElement.hasAttribute("data-skip-intro")) {
      setState("idle");
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      reveal();
    };
    const minimum = new Promise((resolve) => later(() => resolve(null), INTRO_MIN_MS));
    // The CJK @font-face rules arrive in a late, non-blocking stylesheet
    // (see app/layout.tsx). document.fonts.ready only knows about fonts whose
    // rules have been parsed, so wait for that stylesheet first, then give
    // the browser two frames to start the downloads it now needs.
    const cjk = document.querySelector<HTMLLinkElement>("link[data-cjk-font]");
    const cjkCss =
      !cjk || cjk.sheet
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            cjk.addEventListener("load", () => resolve(), { once: true });
            cjk.addEventListener("error", () => resolve(), { once: true });
          });
    const fonts = cjkCss
      .then(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
      .then(() => document.fonts.ready);
    Promise.all([fonts, minimum]).then(finish);
    later(finish, INTRO_MAX_MS);
    const pendingTimers = timers.current;
    return () => pendingTimers.forEach((id) => window.clearTimeout(id));
    // Runs once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll restoration: a reload always starts at the top (where the intro is
  // designed to open), while Back/Forward inside the site still return to
  // where the reader was.
  //
  // The browser decides from the setting stored on the history entry when the
  // reload starts, so the entry is switched to "manual" as the document is
  // being left (reload, close, leaving the site). In-site navigation never
  // unloads the document, so there the setting stays "auto" and the browser
  // restores positions as usual. The boot script in app/layout.tsx sets
  // "manual" again at the start of each load; it is handed back once the
  // load has settled.
  useEffect(() => {
    const manual = () => {
      window.clearTimeout(manualTimer.current);
      history.scrollRestoration = "manual";
    };
    const auto = () => {
      window.clearTimeout(manualTimer.current);
      manualTimer.current = window.setTimeout(() => {
        history.scrollRestoration = "auto";
      }, SCROLL_AUTO_AFTER_MS);
    };
    if (document.readyState === "complete") auto();
    else window.addEventListener("load", auto, { once: true });
    window.addEventListener("pageshow", auto);
    window.addEventListener("beforeunload", manual);
    window.addEventListener("pagehide", manual);
    return () => {
      window.clearTimeout(manualTimer.current);
      window.removeEventListener("load", auto);
      window.removeEventListener("pageshow", auto);
      window.removeEventListener("beforeunload", manual);
      window.removeEventListener("pagehide", manual);
    };
  }, []);

  // The new route has rendered: bring the content back.
  useEffect(() => {
    // Not on the first load: there the intro hands the spin over itself.
    // Back/Forward land here too, without the fade.
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const target = visibleTarget();
        if (target) handOver(target);
      }
    }
    if (pending.current) fadeIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Internal link clicks: fade the content out first, then navigate.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (pending.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || !link.getAttribute("href")) return;
      // data-no-transition opts a link out of the page fade.
      if (link.hasAttribute("download") || link.hasAttribute("data-no-transition")) return;
      if (link.target && link.target !== "_self") return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (hash links such as /#works on the home page): no curtain.
      if (trimSlash(url.pathname) === trimSlash(window.location.pathname)) return;
      // Files such as /feed.xml are not routes; let the browser handle them.
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return;

      // Next's <Link> skips its own navigation when the event is already
      // prevented, so this listener (capture phase) takes over.
      event.preventDefault();
      pending.current = true;
      document.documentElement.dataset.nav = "out";
      later(() => router.push(url.pathname + url.search + url.hash), FADE_OUT_MS);
      later(() => {
        if (pending.current) fadeIn();
      }, FADE_OUT_MS + NAV_TIMEOUT_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  return (
    <div ref={el} aria-hidden className="page-curtain" data-state="intro">
      <span className="page-curtain-hole" />
      <div className="page-curtain-ring">
        <svg viewBox="0 0 160 160" fill="currentColor" className="size-[120px] lg:size-[160px]">
          {CURTAIN_RING_PATHS.map((d) => (
            <path key={d.slice(0, 40)} d={d} />
          ))}
        </svg>
      </div>
    </div>
  );
}
