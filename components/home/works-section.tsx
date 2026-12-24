"use client";

import { useState } from "react";
import { Section } from "@/components/ui/section";
import { WorkList, WorkTabs, type WorkGroup } from "@/components/ui/work-list";

/** Works block: the category tabs live in the title column, the slider beside it. */
export function WorksSection({ groups }: { groups: WorkGroup[] }) {
  const [active, setActive] = useState(0);
  const current = groups[active] ?? groups[0];
  if (!current) return null;

  return (
    <Section
      id="works"
      title="Works"
      // The slides fly in from the right on their own (WorkList), so the
      // content column doesn't fade up. The line sits past the point where
      // RevealBlock starts turning this half of the page from black to grey
      // (65% for the block = ~78% for this section), so the slides don't
      // arrive in the dark.
      enterContent={false}
      enterLine={60}
      aside={
        groups.length > 1 && (
          <WorkTabs groups={groups} active={active} onChange={setActive} />
        )
      }
    >
      {/* key remounts the slider so it starts from the first slide again */}
      <WorkList key={current.label} list={current.items} />
    </Section>
  );
}
