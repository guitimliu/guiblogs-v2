"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import { InputField } from "@/components/ui/input-field";
import { formatDate } from "@/lib/format";

// The index is built after `next build` (scripts/build-search-index.mjs) and
// served as static files, so the bundler must leave this import alone.
const PAGEFIND_URL = "/pagefind/pagefind.js";
const MAX_RESULTS = 20;
const DEBOUNCE_MS = 200;

type PagefindData = {
  url: string;
  excerpt: string;
  meta: { title?: string; date?: string; type?: string };
};
type Pagefind = {
  init: () => Promise<void>;
  debouncedSearch: (
    term: string,
    options?: object,
    debounce?: number,
  ) => Promise<{ results: { data: () => Promise<PagefindData> }[] } | null>;
};

let pagefindLoad: Promise<Pagefind> | null = null;
const loadPagefind = () => {
  pagefindLoad ??= (
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ PAGEFIND_URL) as Promise<Pagefind>
  ).then(async (pagefind) => {
    await pagefind.init();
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

/** id of the search field; the header's "/" shortcut focuses it on this page. */
export const SEARCH_INPUT_ID = "site-search";

// The page is static HTML, so the keyword in the URL is only known in the
// browser: "" while prerendering and hydrating, the real value right after.
const noSubscription = () => () => {};
const keywordInUrl = () => new URLSearchParams(window.location.search).get("q") ?? "";
const noKeyword = () => "";

/**
 * The search page's field and results, over the posts, the works and the
 * About page; each result says which of the three it is. Results come from the
 * Pagefind index, loaded when the page opens. The keyword lives in the URL
 * (/search/?q=flex), so a search can be shared, reloaded, and returned to
 * with the Back button.
 */
export function SiteSearch() {
  const fromUrl = useSyncExternalStore(noSubscription, keywordInUrl, noKeyword);
  // null until the reader types; from then on the field is theirs.
  const [typed, setTyped] = useState<string | null>(null);
  const [found, setFound] = useState<{ query: string; items: PagefindData[] } | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const term = typed ?? fromUrl;

  // Start fetching the index right away rather than on the first keystroke.
  useEffect(() => {
    loadPagefind().catch(() => setUnavailable(true));
  }, []);

  const change = (value: string) => {
    setTyped(value);
    const query = value.trim();
    // replaceState: one history entry for the page, not one per keystroke.
    window.history.replaceState(
      null,
      "",
      query ? `?q=${encodeURIComponent(query)}` : window.location.pathname,
    );
  };

  useEffect(() => {
    const query = term.trim();
    if (!query) return;
    let stale = false;
    loadPagefind()
      .then(async (pagefind) => {
        const search = await pagefind.debouncedSearch(query, {}, DEBOUNCE_MS);
        // null: a newer keystroke took over inside Pagefind's debounce.
        if (!search || stale) return;
        const data = await Promise.all(
          search.results.slice(0, MAX_RESULTS).map((result) => result.data()),
        );
        if (stale) return;
        setFound({
          query,
          items: data.map((item) => ({
            ...item,
            excerpt: withoutTitle(item.excerpt, item.meta.title),
          })),
        });
      })
      .catch(() => {
        if (!stale) setUnavailable(true);
      });
    return () => {
      stale = true;
    };
  }, [term]);

  const query = term.trim();
  // While a search is running, the previous results stay on screen.
  const results = found?.items ?? [];
  const nothingFound = found?.query === query && results.length === 0;

  return (
    <div className="max-w-[760px]">
      <InputField
        id={SEARCH_INPUT_ID}
        label="搜尋文章、作品與頁面"
        type="search"
        value={term}
        onChange={(event) => change(event.target.value)}
        placeholder="輸入關鍵字，例如 Flex、Vue、Git"
        autoComplete="off"
        enterKeyHint="search"
        autoFocus
      />

      <div aria-live="polite" className="mt-10">
        {unavailable ? (
          <p className="text-body text-ink-muted">
            搜尋暫時無法使用。
            {process.env.NODE_ENV !== "production" &&
              "開發模式下要先執行一次 pnpm build 才有搜尋索引。"}
          </p>
        ) : !query ? (
          <Browse lead="或是從這裡找：" />
        ) : nothingFound ? (
          <>
            <p className="text-body text-ink-muted">找不到跟「{query}」有關的內容。</p>
            <Browse lead="換個關鍵字，或從這裡找：" className="mt-6" />
          </>
        ) : (
          <ul>
            {results.map((result) => {
              // Works link out to the live site; everything else is a page here.
              const external = /^https?:\/\//.test(result.url);
              // The index is a build artefact; don't let a bad value break the list.
              const hasDate = !Number.isNaN(Date.parse(result.meta.date ?? ""));
              const body = (
                <>
                  <Icon
                    name="arrow-forward"
                    className="mt-7 size-6 transition-transform duration-300 group-hover:translate-x-1"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-2">
                    {result.meta.type && (
                      <span className="self-start rounded-full border border-ink px-2.5 py-0.5 text-caption leading-tight">
                        {result.meta.type}
                      </span>
                    )}
                    <span className="text-h6 leading-normal lg:text-h5 lg:leading-normal">
                      {result.meta.title}
                    </span>
                    <span
                      className="line-clamp-2 text-caption text-ink-muted [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-ink"
                      // Pagefind escapes the page text; the only markup is <mark>.
                      dangerouslySetInnerHTML={{ __html: result.excerpt }}
                    />
                  </span>
                  {hasDate && result.meta.date && (
                    <time
                      dateTime={result.meta.date}
                      className="mt-7 hidden shrink-0 text-caption leading-normal text-ink-muted sm:block lg:text-h6 lg:leading-normal"
                    >
                      {formatDate(result.meta.date)}
                    </time>
                  )}
                </>
              );
              const row = "group flex gap-3 border-b-2 border-ink pb-5";
              return (
                <li key={result.url} className="pt-5 first:pt-0">
                  {external ? (
                    <a href={result.url} target="_blank" rel="noopener noreferrer" className={row}>
                      {body}
                    </a>
                  ) : (
                    // Results change with every keystroke; don't prefetch them.
                    <Link href={result.url} prefetch={false} className={row}>
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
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
