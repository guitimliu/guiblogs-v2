"use client";

import { useState, type ReactNode } from "react";
import { PageShell } from "@/components/ui/page-shell";
import { WorkCardList } from "@/components/ui/work-card";
import { WorkTabs, type WorkGroup } from "@/components/ui/work-list";
import type { Crumb } from "@/lib/schema";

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

  return (
    <PageShell
      label="Works"
      crumbs={crumbs}
      aside={
        groups.length > 1 && (
          <WorkTabs groups={groups} active={active} onChange={setActive} />
        )
      }
    >
      {children}
      {groups.map((group, i) => (
        <section key={group.label} hidden={i !== active}>
          <h2 className="sr-only">{group.label}</h2>
          <WorkCardList list={group.items} />
        </section>
      ))}
    </PageShell>
  );
}
