import Link from "next/link";
import type { Crumb } from "@/lib/schema";

/**
 * Breadcrumb trail: every ancestor as a link, then the current page as plain
 * text (aria-current). Pass the full trail, current page last — the same
 * Crumb[] (absolute URLs) that goes to breadcrumbSchema(), so the markup and
 * the structured data stay in sync.
 *
 * The trail stays on one line: a long last item (a post title) is cut with
 * an ellipsis rather than wrapping, since the full title is the <h1> below.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  if (items.length === 0) return null;
  const last = items.length - 1;
  return (
    <nav
      aria-label="Breadcrumbs"
      className="mb-6 flex items-center gap-x-2 text-caption text-ink-muted"
    >
      {items.map((item, i) => (
        <span
          key={item.url}
          className={`flex items-center gap-x-2 ${i === last ? "min-w-0" : "shrink-0"}`}
        >
          {i > 0 && <span className="text-ink-30">/</span>}
          {i === last ? (
            <span aria-current="page" className="truncate py-1.5 text-ink">
              {item.name}
            </span>
          ) : (
            <Link href={item.url} className="inline-block py-1.5 transition-colors hover:text-ink">
              {item.name}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
