import Link from "next/link";
import { CategoryRow } from "@/components/blog/category-row";
import { Icon } from "@/components/ui/icon";
import { getPublishedPosts, getTopCategories } from "@/lib/posts";

// How many categories are listed by name; the rest are behind "更多".
const SHOWN = 6;

/**
 * The Blog's category switch: 全部, the categories with the most posts, and
 * a way to the full list. It looks like the tabs on the Works page, but every
 * item is a link to a page of its own (/blog/, /categories/<name>/), so a
 * category can be shared, bookmarked and paged back from.
 *
 * `active` is the category being shown; leave it out on the Blog list itself.
 * A category that isn't among the listed ones lights up "更多".
 *
 * Two layouts, as on the search page's filter: "column" under the page title
 * (the current one has an arrow), "row" above the list on small screens (the
 * current one is underlined).
 */
export function CategoryNav({
  active,
  variant,
  className = "",
}: {
  active?: string;
  variant: "column" | "row";
  className?: string;
}) {
  const top = getTopCategories(SHOWN);
  const items = [
    { label: "全部", href: "/blog/", count: getPublishedPosts().length, current: !active },
    ...top.map(({ name, count }) => ({
      label: name,
      href: `/categories/${name}/`,
      count,
      current: name === active,
    })),
    {
      label: "更多 →",
      href: "/categories/",
      count: undefined,
      current: Boolean(active) && !top.some(({ name }) => name === active),
    },
  ];
  const column = variant === "column";

  const links = items.map((item) => (
    <li key={item.href} className={column ? "enter-up" : "shrink-0"}>
      <Link
        href={item.href}
        aria-current={item.current ? "page" : undefined}
        className={`flex items-center gap-1 whitespace-nowrap transition-colors duration-300 ${
          column ? "text-body" : "border-b-2 pb-1 text-h6"
        } ${
          item.current
            ? "border-ink text-ink"
            : "border-transparent text-ink-muted hover:text-ink"
        }`}
      >
        {column && (
          <Icon name="arrow-right" className={`size-5 ${item.current ? "" : "invisible"}`} />
        )}
        {item.label}
        {item.count !== undefined && (
          <span className="tabular-nums text-ink-muted">{item.count}</span>
        )}
      </Link>
    </li>
  ));

  return (
    <nav aria-label="文章分類" className={className}>
      {column ? (
        // One after the other, once the page title has turned upright
        // (--enter-base is that wait), like the Works tabs.
        <ul className="enter-each flex flex-col gap-2 [--enter-base:280ms]">{links}</ul>
      ) : (
        <CategoryRow>{links}</CategoryRow>
      )}
    </nav>
  );
}
