"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    __enterOnView?: boolean;
  }
}

// Where the top of an element has to reach before it plays, as a percentage
// of the viewport height. Override per element: data-enter-on-view="60".
const DEFAULT_LINE = 88;
const IMAGE_WAIT_MS = 500;
// Gap between two rows of an .enter-each list, before --enter-stagger.
// Keep in step with the 80ms in globals.css.
const ROW_STEP_MS = 80;
// The longest a row waits for the rows before it (before --enter-stagger):
// past this, rows come in together, so content never lags a fast scroll.
const ROW_WAIT_MAX_MS = 250;
// A row takes less time to come in than a block (650ms in globals.css),
// which is paced for something seen once, not for row after row.
const ROW_FADE_MS = 400;
// Card grids ([data-enter-rows]): the gap between two rows of cards and the
// longest a row waits for the rows above it, both before --enter-stagger.
// Wider than a list's: a row of cards is a bigger thing to take in.
const CARD_ROW_STEP_MS = 150;
// The gap between two cards of the same row (left, then right).
const CARD_STEP_MS = 120;
const CARD_ROW_WAIT_MAX_MS = 450;

/** A CSS time as written or as minified: "220ms", ".22s". */
function toMs(value: string): number {
  const amount = parseFloat(value) || 0;
  return /\d\s*s$/.test(value.trim()) && !value.trim().endsWith("ms") ? amount * 1000 : amount;
}

/**
 * Plays .enter-up animations (globals.css) when their [data-enter-on-view]
 * block scrolls into view, once. The animation itself is CSS; this only adds
 * data-entered. While the intro curtain is still closed the CSS keeps
 * everything paused, so blocks already on screen start exactly when the
 * curtain opens.
 *
 * Fast scrolling: rows of a list queue up only so far (ROW_WAIT_MAX_MS), and
 * whatever was scrolled past without playing is shown as it is.
 *
 * Card grids: blocks inside a [data-enter-rows] list come in a row at a time.
 * Cards that sit side by side are set off together, as soon as the first of
 * them reaches the line (the right column sits lower and would otherwise
 * lag), and come in one after the other, left to right; each row starts one
 * step after the last card of the row above it. --enter-base on the list
 * is the wait before its first row.
 *
 * With data-enter-images the block first waits (at most IMAGE_WAIT_MS) for
 * its images to decode, so it doesn't fade in around empty frames.
 */
export function EnterOnView() {
  const pathname = usePathname();

  useEffect(() => {
    window.__enterOnView = true;
    const blocks = Array.from(
      document.querySelectorAll<HTMLElement>("[data-enter-on-view]:not([data-entered])"),
    );
    if (!blocks.length) return;

    // Time on the animations' own clock. While the intro curtain is closed
    // every animation is paused, so nothing has started yet: the clock
    // stands at zero and starts running when the curtain opens.
    const root = document.documentElement;
    let origin: number | null = root.hasAttribute("data-intro") ? null : performance.now();
    const introWatch = new MutationObserver(() => {
      if (origin === null && !root.hasAttribute("data-intro")) origin = performance.now();
    });
    introWatch.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
    const clock = () => (origin === null ? 0 : performance.now() - origin);
    // Per .enter-each list: when the next row may start, on that clock.
    const queues = new Map<Element, number>();
    // Per .enter-each list: the latest a row may start, on that clock.
    const limits = new Map<Element, number>();

    const observers = new Map<number, IntersectionObserver>();
    /** Resolves when the blocks' images are decoded, or after IMAGE_WAIT_MS. */
    const imagesReady = (group: HTMLElement[]) => {
      const images = group
        .filter((block) => block.hasAttribute("data-enter-images"))
        .flatMap((block) => Array.from(block.querySelectorAll("img")))
        .map((img) => img.decode().catch(() => {}));
      if (!images.length) return Promise.resolve();
      return Promise.race([
        Promise.all(images).then(() => {}),
        new Promise<void>((resolve) => setTimeout(resolve, IMAGE_WAIT_MS)),
      ]);
    };
    const enter = (block: HTMLElement) => {
      observers.forEach((observer) => observer.unobserve(block));
      const mark = () => block.setAttribute("data-entered", "");
      if (!block.hasAttribute("data-enter-images")) return mark();
      imagesReady([block]).then(mark);
    };

    // Card grids. A row is the cards whose grid cells share a top edge
    // (offsetTop: the layout position, before the right column's offset), so
    // it is two cards on desktop and one on mobile without asking which.
    const rowTop = (block: HTMLElement, list: HTMLElement) => {
      let cell = block;
      while (cell.parentElement && cell.parentElement !== list) cell = cell.parentElement;
      return cell.offsetTop;
    };
    // Rows already taken, waiting for their images.
    const claimed = new WeakSet<HTMLElement>();
    // Per card grid: the rows before this one have started. Rows wait for it,
    // so a row with slow images can't be overtaken by the row below.
    const turns = new Map<HTMLElement, Promise<void>>();
    const enterRows = (list: HTMLElement, rows: HTMLElement[][]) => {
      const cards = rows.flat();
      cards.forEach((card) => {
        claimed.add(card);
        observers.forEach((observer) => observer.unobserve(card));
      });
      const start = () => {
        const now = clock();
        const styles = getComputedStyle(list);
        const stagger = parseFloat(styles.getPropertyValue("--enter-stagger")) || 1;
        // What is left of the header's part of the opening (--intro-wait
        // counts from the moment the curtain opens).
        const hold = Math.max(0, toMs(styles.getPropertyValue("--intro-wait")) - now);
        const head = list.querySelector("[data-enter-on-view]");
        let opened: number | null = null;
        rows.forEach((row) => {
          const base = row.some((card) => card === head)
            ? toMs(styles.getPropertyValue("--enter-base")) * stagger
            : 0;
          const earliest = now + base + hold;
          opened ??= earliest;
          const first = opened;
          const at = Math.min(
            Math.max(earliest, queues.get(list) ?? 0),
            Math.max(earliest, opened + CARD_ROW_WAIT_MAX_MS * stagger),
          );
          const step = CARD_STEP_MS * stagger;
          queues.set(list, at + (row.length - 1) * step + CARD_ROW_STEP_MS * stagger);
          row.forEach((card, k) => {
            card.style.animationDelay = `${Math.round(at + k * step - now)}ms`;
            // Once it has played, keep only the wait for the rows that came
            // in with it: if the grid is hidden and shown again (the Works
            // tabs) the animation replays, row by row but without the
            // opening waits.
            // Never longer than the delay it played with, which would put a
            // finished animation back in its active phase.
            const settle = (event: AnimationEvent) => {
              if (event.target !== card) return;
              card.removeEventListener("animationend", settle);
              card.removeEventListener("animationcancel", settle);
              card.style.animationDelay = `${Math.round(at + k * step - first)}ms`;
            };
            card.addEventListener("animationend", settle);
            card.addEventListener("animationcancel", settle);
            card.setAttribute("data-entered", "");
          });
        });
      };
      const turn = Promise.all([turns.get(list), imagesReady(cards)]).then(start);
      turns.set(list, turn);
    };
    const onIntersect: IntersectionObserverCallback = (entries) => {
      const arrived = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement);
      // Rows of an .enter-each list arrive on their own as the page scrolls,
      // but never out of order or on top of each other: each list keeps a
      // queue, and a row starts one step after the row before it — at once
      // if that one is long gone. This replaces the position-in-list delay
      // from globals.css, which would make a late row wait for nothing and
      // let a row that arrives a moment later overtake the ones before it.
      const now = clock();
      const openedAt = new Map<Element, number>();
      arrived
        .filter((el) => el.parentElement?.classList.contains("enter-each"))
        .sort((a, b) =>
          a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
        )
        .forEach((row) => {
          const list = row.parentElement!;
          const styles = getComputedStyle(list);
          const stagger = parseFloat(styles.getPropertyValue("--enter-stagger")) || 1;
          // The list's opening wait applies to the row that opens it.
          const base =
            row === list.firstElementChild
              ? toMs(styles.getPropertyValue("--enter-base")) * stagger
              : 0;
          // Rows already on screen when the curtain opens wait for the
          // header, like the rest of the first screen (--intro-wait).
          const hold = origin === null ? toMs(styles.getPropertyValue("--intro-wait")) : 0;
          const earliest = now + base + hold;
          // The limit counts from the first row of this arrival, so a list
          // that opens with a wait keeps its steps after it. It never moves
          // back: a row on the edge of the trigger line can arrive a moment
          // after the others, while they are still in that opening wait, and
          // a limit counted from its own arrival would let it overtake them.
          const opened = openedAt.get(list) ?? earliest;
          openedAt.set(list, opened);
          const limit = Math.max(opened + ROW_WAIT_MAX_MS * stagger, limits.get(list) ?? 0);
          limits.set(list, limit);
          const start = Math.min(
            Math.max(earliest, queues.get(list) ?? 0),
            Math.max(earliest, limit),
          );
          queues.set(list, start + ROW_STEP_MS * stagger);
          row.style.animationDelay = `${Math.round(start - now)}ms`;
          row.style.animationDuration = `${ROW_FADE_MS}ms`;
        });
      // Cards of a [data-enter-rows] grid: whichever card of a row arrives
      // first brings the rest of its row with it.
      const grids = new Map<HTMLElement, Set<number>>();
      const single: HTMLElement[] = [];
      arrived.forEach((block) => {
        const list = block.closest<HTMLElement>("[data-enter-rows]");
        if (!list) return single.push(block);
        if (claimed.has(block)) return;
        if (!grids.has(list)) grids.set(list, new Set());
        grids.get(list)!.add(rowTop(block, list));
      });
      grids.forEach((tops, list) => {
        const rows = new Map<number, HTMLElement[]>();
        list
          .querySelectorAll<HTMLElement>("[data-enter-on-view]:not([data-entered])")
          .forEach((card) => {
            if (claimed.has(card)) return;
            const top = rowTop(card, list);
            if (!tops.has(top)) return;
            if (!rows.has(top)) rows.set(top, []);
            rows.get(top)!.push(card);
          });
        enterRows(
          list,
          Array.from(rows.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([, row]) => row),
        );
      });
      single.forEach(enter);
      // Blocks and rows that were scrolled past before they could play (a
      // fast scroll, a jump down the page, a restored scroll position; the
      // observer reports none of these) are simply there: no animation
      // left waiting for the reader to scroll back up.
      if (arrived.length) {
        blocks.forEach((block) => {
          if (block.hasAttribute("data-entered")) return;
          // Not laid out (a hidden Works tab): nothing was scrolled past,
          // it plays when it is shown.
          if (!block.getClientRects().length) return;
          if (block.getBoundingClientRect().bottom > 0) return;
          observers.forEach((observer) => observer.unobserve(block));
          block.setAttribute("data-enter-skip", "");
          block.setAttribute("data-entered", "");
        });
      }
    };
    // rootMargin pulls the bottom edge of the viewport up to the trigger line.
    // No threshold: a very tall block would never reach a visible ratio.
    blocks.forEach((block) => {
      const line = Number(block.dataset.enterOnView) || DEFAULT_LINE;
      if (!observers.has(line)) {
        observers.set(
          line,
          new IntersectionObserver(onIntersect, { rootMargin: `0px 0px -${100 - line}% 0px` }),
        );
      }
      observers.get(line)!.observe(block);
    });
    return () => {
      observers.forEach((observer) => observer.disconnect());
      introWatch.disconnect();
    };
  }, [pathname]);

  return null;
}
