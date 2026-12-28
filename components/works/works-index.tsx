"use client";

import { useState, type ReactNode } from "react";
import { PageShell } from "@/components/ui/page-shell";
import { WorkCardList } from "@/components/ui/work-card";
import { WorkTabs, type WorkGroup } from "@/components/ui/work-list";
import type { Crumb } from "@/lib/schema";

// The tabs start 280ms after the title and 80ms apart (WorkTabs); the content
// column and its first cards wait until the last one is on its way.
const CARDS_AFTER_TABS_MS = 440;

/**
 * The Works page: category tabs under the title, one group of cards showing.
 *
 * Every group is in the HTML; the tabs only toggle `hidden`. Crawlers that
 * don't run JavaScript read all of them, and showing a group again replays
 * its enter animation (CSS animations restart when display comes back).
 */
export function WorksIndex({
  groups,
  crumbs,
  children,
}: {
  groups: WorkGroup[];
  crumbs: Crumb[];
  /** Rendered above the groups (the page's JSON-LD and <h1>). */
  children?: ReactNode;
}) {
  const [active, setActive] = useState(0);
  // Opening the page: the title, then the tabs under it, then the cards.
  // After a tab switch the cards come in right away.
  const [lead, setLead] = useState(CARDS_AFTER_TABS_MS);

  return (
    <PageShell
      label="Works"
      crumbs={crumbs}
      aside={
        groups.length > 1 && (
          <WorkTabs
            groups={groups}
            active={active}
            onChange={(index) => {
              // A tab is a new list, so it starts from its top, like the
              // category pages of the Blog. "instant": the page's smooth
              // scrolling would run back past the new cards.
              window.scrollTo({ top: 0, behavior: "instant" });
              setActive(index);
              setLead(0);
            }}
          />
        )
      }
      stickyAside
      contentDelay={CARDS_AFTER_TABS_MS}
    >
      {children}
      {groups.map((group, i) => (
        <section key={group.label} hidden={i !== active}>
          <h2 className="sr-only">{group.label}</h2>
          <WorkCardList list={group.items} lead={lead} />
        </section>
      ))}
    </PageShell>
  );
}
