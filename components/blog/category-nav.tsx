import Link from "next/link";
import { CategoryColumn } from "@/components/blog/category-column";
import { CategoryRow } from "@/components/blog/category-row";
import { Icon } from "@/components/ui/icon";
import { getCategoriesByCount, getPublishedPosts } from "@/lib/posts";

/**
 * The Blog's category switch: 全部, then every category, the ones with the
 * most posts first. It looks like the tabs on the Works page, but every
 * item is a link to a page of its own (/blog/, /categories/<name>/), so a
 * category can be shared, bookmarked and paged back from.
 *
 * `active` is the category being shown; leave it out on the Blog list itself.
 *
 * Two layouts, as on the search page's filter: "column" under the page title
 * (the current one has an arrow), "row" above the list on small screens (the
 * current one is underlined). Both stay in reach while the page scrolls, and
 * scroll on their own when the categories don't fit.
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
  const items = [
    { label: "全部", href: "/blog/", count: getPublishedPosts().length, current: !active },
    ...getCategoriesByCount().map(({ name, count }) => ({
      label: name,
      href: `/categories/${name}/`,
      count,
      current: name === active,
    })),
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
        <span className="tabular-nums text-ink-muted">{item.count}</span>
      </Link>
    </li>
  ));

  return column ? (
    <CategoryColumn className={className}>{links}</CategoryColumn>
  ) : (
    <CategoryRow className={className}>{links}</CategoryRow>
  );
}
