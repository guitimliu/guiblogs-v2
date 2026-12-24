import Link from "next/link";

/** Small bordered pill for tags / categories. Fills black on hover. */
export function Tag({
  href,
  children,
  count,
}: {
  href: string;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <Link
      href={href}
      // Tag and category indexes show hundreds of these at once; prefetching
      // each one means hundreds of requests the moment the page opens.
      prefetch={false}
      className="inline-flex items-baseline gap-2 rounded-field border border-ink px-4 py-2 text-h6 transition-colors duration-300 hover:bg-ink hover:text-paper"
    >
      {children}
      {count !== undefined && (
        <span className="text-caption opacity-70">{count}</span>
      )}
    </Link>
  );
}
