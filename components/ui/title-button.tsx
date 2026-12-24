import Link from "next/link";

/**
 * Section label ("Works", "Blog"…). A bordered pill that reads horizontally
 * on mobile and turns vertical beside the content on desktop.
 */
export function TitleButton({
  title,
  href,
  vertical = true,
}: {
  title: string;
  href?: string;
  /** Rotate on desktop. Set false to keep it horizontal everywhere. */
  vertical?: boolean;
}) {
  const className = [
    "inline-block whitespace-nowrap rounded-field border border-ink px-5 py-3 text-h4",
    vertical ? "lg:px-3 lg:py-6 lg:text-h2 lg:font-normal lg:[writing-mode:vertical-rl]" : "",
    href ? "transition-colors duration-300 hover:bg-ink hover:text-paper" : "",
  ].join(" ");

  if (href) {
    return (
      <Link href={href} className={className}>
        {title}
      </Link>
    );
  }
  return <div className={className}>{title}</div>;
}
