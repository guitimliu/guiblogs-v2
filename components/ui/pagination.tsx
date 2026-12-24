import Link from "next/link";
import { Icon } from "@/components/ui/icon";

function pageHref(page: number, basePath: string): string {
  return page === 1 ? `${basePath}/` : `${basePath}/page/${page}/`;
}

// Build a windowed list of page numbers around `current`, always including
// page 1 and `total`, with "ellipsis" markers for gaps.
//   1 2 3 ... 14         (current near start)
//   1 ... 6 7 8 ... 14   (current in middle)
//   1 ... 12 13 14       (current near end)
function getPageItems(
  current: number,
  total: number,
): (number | "ellipsis")[] {
  let start = Math.max(1, current - 1);
  let end = Math.min(total, current + 1);
  if (start === 1) end = Math.min(total, 3);
  if (end === total) start = Math.max(1, total - 2);

  const items: (number | "ellipsis")[] = [];
  if (start > 1) {
    items.push(1);
    if (start > 2) items.push("ellipsis");
  }
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total) {
    if (end < total - 1) items.push("ellipsis");
    items.push(total);
  }
  return items;
}

// Same round, 1px-bordered button as the Tools card arrow.
const cell =
  "flex size-11 items-center justify-center rounded-full text-h6 lg:size-[52px] lg:text-h5";
const link = `${cell} border border-ink transition-colors duration-300 hover:bg-ink hover:text-paper`;

export function Pagination({
  current,
  total,
  basePath,
}: {
  current: number;
  total: number;
  basePath: string;
}) {
  if (total <= 1) return null;

  const items = getPageItems(current, total);
  const prev = current > 1 ? current - 1 : null;
  const next = current < total ? current + 1 : null;

  return (
    <nav
      aria-label="分頁"
      className="flex flex-wrap items-center justify-center gap-2 pt-16 lg:gap-3"
    >
      {prev !== null && (
        <Link href={pageHref(prev, basePath)} aria-label="上一頁" className={link}>
          <Icon name="chevron-left" />
        </Link>
      )}

      {items.map((item, i) =>
        item === "ellipsis" ? (
          <span key={`e-${i}`} aria-hidden className={`${cell} text-ink-30`}>
            …
          </span>
        ) : item === current ? (
          <span
            key={item}
            aria-current="page"
            className={`${cell} border border-ink bg-ink text-paper`}
          >
            {item}
          </span>
        ) : (
          <Link key={item} href={pageHref(item, basePath)} className={link}>
            {item}
          </Link>
        ),
      )}

      {next !== null && (
        <Link href={pageHref(next, basePath)} aria-label="下一頁" className={link}>
          <Icon name="chevron-right" />
        </Link>
      )}
    </nav>
  );
}
