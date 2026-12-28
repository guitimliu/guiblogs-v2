import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Container, Section } from "@/components/ui/section";
import type { Crumb } from "@/lib/schema";

/**
 * Frame for every inner page: breadcrumbs, then the shared Section layout
 * (vertical TitleButton on the left, content on the right).
 */
export function PageShell({
  label,
  labelHref,
  crumbs,
  heading,
  aside,
  stickyAside,
  contentDelay,
  children,
}: {
  /** Text inside the TitleButton, e.g. "Blog". */
  label: string;
  labelHref?: string;
  /** The full trail, current page last (see Breadcrumbs). */
  crumbs: Crumb[];
  /** Optional page <h1> shown above the content. */
  heading?: ReactNode;
  /** Extra controls next to the TitleButton (see Section). */
  aside?: ReactNode;
  /** Keep those controls in reach while the content scrolls (see Section). */
  stickyAside?: boolean;
  /** Hold the content column back, e.g. until the aside has come in (ms). */
  contentDelay?: number;
  children: ReactNode;
}) {
  return (
    <Container className="pb-20 pt-10 lg:pb-[160px] lg:pt-[72px]">
      <Section
        title={label}
        titleHref={labelHref}
        aside={aside}
        stickyAside={stickyAside}
        enter={false}
        enterContentDelay={contentDelay}
      >
        <Breadcrumbs items={crumbs} />
        {heading && (
          <h1 className="enter-up mb-10 text-h2 lg:mb-14 lg:text-h1">
            {heading}
          </h1>
        )}
        {children}
      </Section>
    </Container>
  );
}
