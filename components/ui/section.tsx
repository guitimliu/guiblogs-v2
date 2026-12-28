import type { CSSProperties, ReactNode } from "react";
import { StickyTitleColumn } from "@/components/ui/sticky-title-column";
import { TitleButton } from "@/components/ui/title-button";

/** Page-width wrapper: 1296px in the 1920 frame, 90% below that. */
export function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-[90%] max-w-site ${className}`}>{children}</div>
  );
}

/**
 * The layout every block shares: the vertical TitleButton in a narrow left
 * column, content on the right. Stacks on mobile.
 */
export function Section({
  id,
  title,
  titleHref,
  aside,
  stickyAside = false,
  children,
  className = "",
  enter = true,
  enterContent = true,
  enterContentDelay = 120,
  enterLine,
}: {
  id?: string;
  title: string;
  titleHref?: string;
  /** Extra controls shown under (desktop) or beside (mobile) the title. */
  aside?: ReactNode;
  /** Keep `aside` in reach while the content scrolls. */
  stickyAside?: boolean;
  children: ReactNode;
  className?: string;
  /** Wait for the block to scroll into view before it animates in. */
  enter?: boolean;
  /** Set false when the content brings its own enter animation. */
  enterContent?: boolean;
  /** How long the content waits after the title, in ms (before --enter-stagger). */
  enterContentDelay?: number;
  /** Trigger line in % of the viewport height (see enter-on-view.tsx). */
  enterLine?: number;
}) {
  const Column = stickyAside ? StickyTitleColumn : "div";
  return (
    <section
      id={id}
      className={`flex flex-col gap-10 lg:flex-row lg:gap-6 ${className}`}
      {...(enter ? { "data-enter-on-view": enterLine ? String(enterLine) : "" } : {})}
    >
      <Column className="flex shrink-0 items-center justify-between gap-6 lg:w-[140px] lg:flex-col lg:items-start lg:justify-start lg:gap-10 wide:w-[196px] wide:pl-[62px]">
        {/* The title turns upright first; whatever sits in `aside` brings its
            own animation and follows it (see WorkTabs). */}
        <TitleButton title={title} href={titleHref} enter />
        {stickyAside ? <div className="lg:sticky lg:top-32">{aside}</div> : aside}
      </Column>
      <div
        className={`min-w-0 flex-1 lg:pt-10 ${enterContent ? "enter-up" : ""}`}
        style={
          enterContent
            ? ({ "--enter-delay": `${enterContentDelay}ms` } as CSSProperties)
            : undefined
        }
      >
        {children}
      </div>
    </section>
  );
}
