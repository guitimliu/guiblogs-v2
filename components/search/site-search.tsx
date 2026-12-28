"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import { useStuck } from "@/components/ui/use-stuck";
import { SEARCH_INPUT_ID } from "@/components/search/search-input-id";
import { InputField } from "@/components/ui/input-field";
import { LoadingRing } from "@/components/ui/loading-ring";
import { ROW_ARROW, ROW_LINK, ROW_TEXT } from "@/components/ui/row-list";
import { formatDate } from "@/lib/format";
import { SEARCH_TYPES } from "@/lib/search";

// The index is built after `next build` (scripts/build-search-index.mjs) and
// served as static files, so the bundler must leave this import alone.
const PAGEFIND_URL = "/pagefind/pagefind.js";
const PAGE_SIZE = 10;
// Every search shows the loading ring for at least this long: most finish in
// a few milliseconds, and the ring would only flicker.
const LOADING_MIN_MS = 700;
// Rows come in as they scroll into view, 80ms apart when several arrive
// together — the numbers of components/enter-on-view.tsx, which does this
// for the lists that are in the page from the start.
const ROW_GAP_MS = 80;
// How long the rows give the column around them to fade up first, before
// --enter-stagger (the column itself starts 120ms in: section.tsx).
const COLUMN_LEAD_MS = 400;
/** When the next row may start, and when the search page appeared. */
type RowQueue = { observer: IntersectionObserver; next: number; since: number };
/** A CSS time as written or as minified: "220ms", ".22s". */
function toMs(value: string): number {
  const text = value.trim();
  const amount = parseFloat(text) || 0;
  return text.endsWith("s") && !text.endsWith("ms") ? amount * 1000 : amount;
}
// The longest a row waits for the rows before it (before --enter-stagger),
// and how long it takes to come in: shorter than the 650ms of .enter-up,
// which is paced for a block seen once, not for row after row.
const ROW_WAIT_MAX_MS = 250;
const ROW_FADE_MS = 400;
const ROW_LINE = 88; // % of the viewport height a row's top has to reach

type PagefindData = {
  url: string;
  excerpt: string;
  meta: { title?: string; date?: string; type?: string };
};
type Pagefind = {
  init: () => Promise<void>;
  filters: () => Promise<unknown>;
  search: (
    term: string,
    options?: object,
  ) => Promise<{
    results: { data: () => Promise<PagefindData> }[];
    /** Matches before the type filter. */
    unfilteredResultCount: number;
    /** Matches per filter value, as if that filter alone were applied. */
    totalFilters: Record<string, Record<string, number>>;
  }>;
};

let pagefindLoad: Promise<Pagefind> | null = null;
const loadPagefind = () => {
  pagefindLoad ??= (
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ PAGEFIND_URL) as Promise<Pagefind>
  ).then(async (pagefind) => {
    await pagefind.init();
    // Searches only report per-filter counts once the filter data is loaded.
    await pagefind.filters();
    return pagefind;
  });
  // A failed load (no index yet) may work on the next try.
  pagefindLoad.catch(() => {
    pagefindLoad = null;
  });
  return pagefindLoad;
};

/**
 * An excerpt around a match in the title starts by repeating the title, which
 * is already the line above it. Drop that overlap: the longest tail of the
 * title that the excerpt opens with. `excerpt` is Pagefind's HTML — escaped
 * text plus <mark> tags.
 */
function withoutTitle(excerpt: string, title = ""): string {
  const tokens = excerpt.match(/<[^>]+>|&[a-z#0-9]+;|[\s\S]/gi) ?? [];
  const isTag = (token: string) => token.startsWith("<");
  const decode: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
  const text = tokens.filter((t) => !isTag(t)).map((t) => decode[t] ?? t).join("");
  let overlap = 0;
  for (let start = 0; start < title.length; start++) {
    if (text.startsWith(title.slice(start))) {
      overlap = title.length - start;
      break;
    }
  }
  if (overlap < 4) return excerpt;
  // Skip `overlap` characters of text, keeping the tags balanced.
  let skipped = 0;
  let cut = 0;
  let inMark = false;
  while (cut < tokens.length && skipped < overlap) {
    if (isTag(tokens[cut])) inMark = !tokens[cut].startsWith("</");
    else skipped++;
    cut++;
  }
  const rest = tokens.slice(cut).join("").trimStart();
  // Cut inside a <mark>: drop its closing tag if nothing of it is left,
  // otherwise reopen it for the part that remains.
  if (!inMark) return rest;
  return rest.startsWith("</mark>") ? rest.slice("</mark>".length).trimStart() : `<mark>${rest}`;
}

const browse = [
  { label: "分類", href: "/categories/" },
  { label: "標籤", href: "/tags/" },
  { label: "歸檔", href: "/archives/" },
];

// The page is static HTML, so the keyword in the URL is only known in the
// browser: "" while prerendering and hydrating, the real value right after.
const noSubscription = () => () => {};
const keywordInUrl = () => new URLSearchParams(window.location.search).get("q") ?? "";
const noKeyword = () => "";

/**
 * The search page's field and results, over the posts, the works and the
 * About page; each result says which of the three it is. Results come from the
 * Pagefind index, loaded when the page opens. A search starts on submit (Enter
 * or the button), not while typing. The keyword searched for lives in the URL
 * (/search/?q=flex), so a search can be shared, reloaded, and returned to
 * with the Back button.
 */
export function SiteSearch() {
  const fromUrl = useSyncExternalStore(noSubscription, keywordInUrl, noKeyword);
  // null until the reader types; from then on the field is theirs.
  const [typed, setTyped] = useState<string | null>(null);
  // The keyword last searched for; null until the first submit, when it is the
  // one in the URL. `run` counts submits, so the same keyword searches again.
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  // Which kind of result to show; null is all of them.
  const [kind, setKind] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [found, setFound] = useState<Found | null>(null);
  // Whether `found` answers the current keyword, filter and page size.
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  // When the column around the rows started to fade up.
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);
  // Rows wait for the scroll before they come in (.enter-up stays paused
  // until data-entered, globals.css). Rows that arrive together queue up
  // in page order, one step apart; a row that arrives later starts at once.
  const rows = useRef<RowQueue | null>(null);
  const rowRef = (row: HTMLLIElement | null) => {
    if (!row) return;
    if (!rows.current) {
      const state = { next: 0, since: mountedAt.current } as RowQueue;
      state.observer = new IntersectionObserver(
        (entries) => {
          const now = performance.now();
          const root = document.documentElement;
          const stagger =
            parseFloat(getComputedStyle(root).getPropertyValue("--enter-stagger")) || 1;
          const lead = COLUMN_LEAD_MS * stagger;
          const done = (el: HTMLElement) => {
            el.setAttribute("data-entered", "");
            state.observer.unobserve(el);
          };
          const arrived = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target as HTMLElement)
            .sort((a, b) =>
              a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
            );
          if (!arrived.length) return;
          // Rows before the first arrival that never came in were scrolled
          // past (a fast scroll, or a jump down the page; the observer says
          // nothing about those). They are simply there, with no late
          // animation waiting for the reader to scroll back up.
          for (
            let el = arrived[0].previousElementSibling as HTMLElement | null;
            el;
            el = el.previousElementSibling as HTMLElement | null
          ) {
            if (el.hasAttribute("data-entered")) continue;
            el.style.animation = "none";
            done(el);
          }
          arrived.forEach((el) => {
              // The column the rows sit in fades up first (and, on a fresh
              // load, only after the curtain and the header); a row that
              // started under it would be seen only as part of that.
              const intro = root.hasAttribute("data-intro");
              const hold = intro
                ? now + toMs(getComputedStyle(root).getPropertyValue("--intro-wait")) + lead
                : state.since + lead;
              // Rows queue one step apart, but only so far: past the limit
              // they come in with the row before them, so content never
              // lags behind a fast scroll.
              const earliest = Math.max(now, hold);
              const start = Math.min(
                Math.max(earliest, state.next),
                earliest + ROW_WAIT_MAX_MS * stagger,
              );
              state.next = start + ROW_GAP_MS * stagger;
              el.style.animationDelay = `${Math.round(start - now)}ms`;
              el.style.animationDuration = `${ROW_FADE_MS}ms`;
              done(el);
            });
        },
        { rootMargin: `0px 0px -${100 - ROW_LINE}% 0px` },
      );
      rows.current = state;
    }
    const { observer } = rows.current;
    observer.observe(row);
    return () => observer.unobserve(row);
  };
  useEffect(() => () => rows.current?.observer.disconnect(), []);

  // Whether the field has stopped under the header (see the bar below).
  const { ref: bar, stuck } = useStuck<HTMLDivElement>();
  const term = typed ?? fromUrl;
  const query = (submitted ?? fromUrl).trim();

  // Start fetching the index right away rather than on the first search.
  useEffect(() => {
    loadPagefind().catch(() => setUnavailable(true));
  }, []);

  const search = (value: string) => {
    const next = value.trim();
    setReady(false);
    setSubmitted(next);
    setRun((n) => n + 1);
    setLimit(PAGE_SIZE);
    // replaceState: one history entry for the page, not one per search.
    window.history.replaceState(
      null,
      "",
      next ? `?q=${encodeURIComponent(next)}` : window.location.pathname,
    );
  };
  // Typing only fills the field: the last results stay until the next submit.
  // Emptying it takes the page back to its start.
  const change = (value: string) => {
    setTyped(value);
    if (!value && query) search("");
  };
  const pick = (value: string | null) => {
    if (value === kind) return;
    setReady(false);
    setKind(value);
    setLimit(PAGE_SIZE);
  };
  const showMore = () => {
    setReady(false);
    setLimit((n) => n + PAGE_SIZE);
  };

  useEffect(() => {
    if (!query) return;
    let stale = false;
    const minimum = new Promise((resolve) => setTimeout(resolve, LOADING_MIN_MS));
    loadPagefind()
      .then(async (pagefind) => {
        const search = await pagefind.search(query, kind ? { filters: { type: kind } } : {});
        if (stale) return;
        const data = await Promise.all(
          search.results.slice(0, limit).map((result) => result.data()),
        );
        await minimum;
        if (stale) return;
        setReady(true);
        setFound({
          query,
          items: data.map((item) => ({
            ...item,
            excerpt: withoutTitle(item.excerpt, item.meta.title),
          })),
          matches: search.results.length,
          total: search.unfilteredResultCount,
          perKind: search.totalFilters.type ?? {},
        });
      })
      .catch(() => {
        if (!stale) setUnavailable(true);
      });
    return () => {
      stale = true;
    };
  }, [query, run, kind, limit]);

  const results = found?.items ?? [];
  const settled = ready && found?.query === query;
  // "Show more" keeps the list and loads below it; any other search replaces
  // the list with the ring.
  const loadingMore = !settled && limit > PAGE_SIZE && results.length > 0;
  const nothingFound = settled && found.total === 0;
  const showFilter = !unavailable && !!query && !!found && found.total > 0;
  const filter = showFilter && (
    <KindFilter kind={kind} total={found.total} perKind={found.perKind} onPick={pick} />
  );

  // With a keyword the page keeps at least a screenful for the results, so
  // the footer doesn't jump when they arrive. Before hydration the boot
  // script's html[data-search-query] holds the same room (app/layout.tsx);
  // from here on the class below does.
  useEffect(() => {
    if (query) delete document.documentElement.dataset.searchQuery;
  }, [query]);
  useEffect(() => () => void delete document.documentElement.dataset.searchQuery, []);

  return (
    <div
      className={`site-search max-w-[760px] content-start xl:grid xl:max-w-none xl:grid-cols-[minmax(0,760px)_minmax(0,1fr)] xl:gap-x-10 wide:gap-x-14 ${
        query ? "min-h-svh" : ""
      }`}
    >
      <div className="min-w-0">
        {/* Submitting (Enter, the button, the keyboard's search key) starts
            the search and puts the keyboard away. */}
        <form
          role="search"
          className="contents"
          onSubmit={(event) => {
            event.preventDefault();
            search(term);
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          }}
        >
        <InputField
          id={SEARCH_INPUT_ID}
          label="搜尋文章、作品與頁面"
          labelAside={
            !unavailable &&
            query &&
            settled && (
              // Keyed by the number, so a new count comes in like the rows do.
              <span
                key={`${kind}|${found.matches}`}
                className="enter-up shrink-0 whitespace-nowrap text-caption leading-none text-ink-muted tabular-nums"
              >
                共 {found.matches} 筆
              </span>
            )
          }
          type="search"
          value={term}
          onChange={(event) => change(event.target.value)}
          placeholder="輸入關鍵字，例如 Flex、Vue、Git"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus
          // The field stays right under the header (68px, 92px from lg)
          // while the results scroll, level with the side column. Once
          // there, its bar takes the header's own frosted backing, so the
          // results pass behind it like they do behind the header.
          loose
          fieldRef={bar}
          fieldClassName={`sticky top-[68px] z-10 -mx-3 -mt-2 px-3 py-2 transition-[background-color,backdrop-filter] duration-300 lg:top-[92px] ${
            stuck
              ? "bg-paper/80 backdrop-blur-sm after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-6 after:bg-linear-to-b after:from-paper/80 after:to-transparent after:content-['']"
              : ""
          }`}
          trailing={
            <button
              type="submit"
              aria-label="搜尋"
              className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center transition-opacity duration-300 hover:opacity-50"
            >
              <Icon name="search" className="size-6" />
            </button>
          }
        />
        </form>

        {/* Below xl the filter is a row under the field; from xl it is the
            column on the right. */}
        {filter && <div className="mt-4 xl:hidden">{filter}</div>}

        <div aria-live="polite" className="mt-4 xl:mt-6">
          {unavailable ? (
            <p className="text-body text-ink-muted">
              搜尋暫時無法使用。
              {process.env.NODE_ENV !== "production" &&
                "開發模式下要先執行一次 pnpm build 才有搜尋索引。"}
            </p>
          ) : !query ? (
            <Browse lead="或是從這裡找：" className="xl:hidden" />
          ) : !settled && !loadingMore ? (
            <div className="pt-12 lg:pt-20">
              <LoadingRing label="搜尋中" className="size-[120px] lg:size-[160px]" />
            </div>
          ) : nothingFound ? (
            <>
              <p className="text-body text-ink-muted">找不到跟「{query}」有關的內容。</p>
              <Browse lead="換個關鍵字，或從這裡找：" className="mt-6 xl:hidden" />
            </>
          ) : settled && results.length === 0 ? (
            <p className="text-body text-ink-muted">
              「{query}」在{kind}裡沒有結果，其他類型有 {found.total} 筆。
            </p>
          ) : (
            <>
              {/* A new search or filter is a new list, so its rows come in
                  again; "show more" keeps the list and only adds rows.
                  Either way a row comes in when it scrolls into view. */}
              <ul key={`${found?.query}|${kind}`}>
                {results.map((result) => {
                  // Works link out to the live site; everything else is a page here.
                  const external = /^https?:\/\//.test(result.url);
                  // The index is a build artefact; don't let a bad value break the list.
                  const hasDate = !Number.isNaN(Date.parse(result.meta.date ?? ""));
                  const body = (
                    <>
                      <Icon
                        name="arrow-forward"
                        className={`mt-7 size-6 ${ROW_ARROW}`}
                      />
                      <span className={`flex min-w-0 flex-1 flex-col gap-2 ${ROW_TEXT}`}>
                        {result.meta.type && (
                          <span className="self-start rounded-full border border-current px-2.5 py-0.5 text-caption leading-tight">
                            {result.meta.type}
                          </span>
                        )}
                        <span className="text-h6 leading-normal lg:text-h5 lg:leading-normal">
                          {result.meta.title}
                        </span>
                        <span
                          className={`line-clamp-2 text-caption [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-ink text-ink-muted`}
                          // Pagefind escapes the page text; the only markup is <mark>.
                          dangerouslySetInnerHTML={{ __html: result.excerpt }}
                        />
                      </span>
                      {hasDate && result.meta.date && (
                        <time
                          dateTime={result.meta.date}
                          className={`mt-7 hidden shrink-0 text-caption leading-normal sm:block lg:text-h6 lg:leading-normal text-ink-muted`}
                        >
                          {formatDate(result.meta.date)}
                        </time>
                      )}
                    </>
                  );
                  const row = `${ROW_LINK} py-7 lg:py-8`;
                  return (
                    <li key={result.url} ref={rowRef} className="enter-up" data-enter-on-view>
                      {external ? (
                        <a href={result.url} target="_blank" rel="noopener noreferrer" className={row}>
                          {body}
                        </a>
                      ) : (
                        // Results change with every search; don't prefetch them.
                        <Link href={result.url} prefetch={false} className={row}>
                          {body}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
              {loadingMore && (
                <div className="mt-8">
                  <LoadingRing label="載入更多結果" className="size-20" />
                </div>
              )}
              {settled && results.length < found.matches && (
                <p className="mt-8 text-right">
                  <button
                    type="button"
                    onClick={showMore}
                    className="link-fill cursor-pointer px-0.5 text-h6"
                  >
                    再顯示 {Math.min(PAGE_SIZE, found.matches - results.length)} 筆 ↓
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Same place and frame as the contents list beside a post. */}
      <aside className="hidden xl:block">
        {/* Stands in for the field's label, so the list starts level with
            the field itself and both stop at the same height when stuck. */}
        <p aria-hidden className="invisible mb-3 text-h6">
          &nbsp;
        </p>
        <div className="sticky top-[100px] border-t-2 border-ink pt-5">
        {filter || (
          <>
            <p className="mb-4 text-h5">瀏覽</p>
            <ul className="space-y-2 text-body">
              {browse.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-fill px-0.5">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        </div>
      </aside>
    </div>
  );
}

type Found = {
  query: string;
  items: PagefindData[];
  /** Matches under the current type filter (more than `items` when paged). */
  matches: number;
  /** Matches of every type. */
  total: number;
  perKind: Record<string, number>;
};

/**
 * 全部／部落格／作品／頁面 with the number of matches each. A row of buttons
 * under the field on small screens, a list in the side column from xl.
 */
function KindFilter({
  kind,
  total,
  perKind,
  onPick,
}: {
  kind: string | null;
  total: number;
  perKind: Record<string, number>;
  onPick: (kind: string | null) => void;
}) {
  const options: { value: string | null; label: string; count: number }[] = [
    { value: null, label: "全部", count: total },
    ...Object.values(SEARCH_TYPES).map((type) => ({
      value: type,
      label: type,
      count: perKind[type] ?? 0,
    })),
  ];
  return (
    <>
      <p className="mb-4 hidden text-h5 xl:block">類型</p>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 xl:flex-col xl:gap-2">
        {options.map((option) => {
          const active = option.value === kind;
          return (
            <li key={option.label}>
              <button
                type="button"
                aria-pressed={active}
                // Nothing to show: stays in place so the list doesn't jump.
                disabled={option.count === 0 && !active}
                onClick={() => onPick(option.value)}
                // The current one: underlined in the row, an arrow in the column.
                className={`flex cursor-pointer items-center gap-1 whitespace-nowrap border-b-2 text-h6 transition-colors duration-300 disabled:cursor-default disabled:text-ink-10 xl:border-b-0 xl:text-body ${
                  active ? "border-ink text-ink" : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <Icon
                  name="arrow-right"
                  className={`hidden size-5 xl:block ${active ? "" : "xl:invisible"}`}
                />
                {option.label}
                <span className="tabular-nums text-ink-muted">{option.count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Browse({ lead, className = "" }: { lead: string; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-body text-ink-muted ${className}`}>
      {lead}
      {browse.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="link-fill px-0.5 text-h6 text-ink"
        >
          {item.label}
        </Link>
      ))}
    </p>
  );
}
