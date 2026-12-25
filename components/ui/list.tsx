import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/icon";

/** A titled group of list rows ("前端技能" + its rows). */
export function ListGroup({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div data-enter-on-view className="flex flex-col gap-5">
      {title && <h2 className="enter-up text-h4 lg:text-h2">{title}</h2>}
      {/* Each row comes in when it scrolls into view; rows that arrive
          together follow one another, after the title (enter-on-view.tsx). */}
      <ul className="enter-each [--enter-base:100ms]">{children}</ul>
    </div>
  );
}

/**
 * Experience row: arrow, a title with an optional second line, and a muted
 * date. Closed by a full-width 2px rule on desktop.
 */
export function ExperienceItem({
  title,
  sub,
  date,
  href,
}: {
  title: string;
  sub?: string;
  date?: string;
  href?: string;
}) {
  const body = (
    <>
      <Icon name="arrow-forward" className="size-6 lg:mt-px lg:size-8" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        {date && (
          <p className="text-h5 text-ink-muted lg:order-2 lg:shrink-0 lg:text-h4">
            {date}
          </p>
        )}
        <div className="flex min-w-0 flex-col gap-2 lg:gap-3">
          <p className="text-h5 lg:text-h3">{title}</p>
          {sub && <p className="text-h5 lg:text-h4">{sub}</p>}
        </div>
      </div>
    </>
  );
  return (
    <li data-enter-on-view className="enter-up flex flex-col gap-6 pt-6 lg:pt-8">
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex gap-3 transition-opacity duration-300 hover:opacity-50"
        >
          {body}
        </a>
      ) : (
        <div className="flex gap-3">{body}</div>
      )}
      <div className="ml-9 h-0.5 bg-ink lg:ml-0" />
    </li>
  );
}

/** Skill row: icon + one line of text, ruled under the text column. */
export function SkillItem({
  icon = "star",
  children,
}: {
  icon?: IconName;
  children: ReactNode;
}) {
  return (
    <li data-enter-on-view className="enter-up flex gap-3 pt-6 lg:pt-8">
      <Icon name={icon} className="size-6 lg:mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <p className="text-h5 lg:text-h4">{children}</p>
        <div className="h-0.5 bg-ink" />
      </div>
    </li>
  );
}
