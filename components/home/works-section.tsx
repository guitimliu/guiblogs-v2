"use client";

import Link from "next/link";
import { useState } from "react";
import { Section } from "@/components/ui/section";
import { WorkList, WorkTabs, type WorkGroup } from "@/components/ui/work-list";

/** Works block: the category tabs live in the title column, the slider beside it. */
export function WorksSection({ groups }: { groups: WorkGroup[] }) {
  const [active, setActive] = useState(0);
  // The strip runs in from its far end only the first time; after a tab
  // switch the works just settle into place (WorkList, `entrance`).
  const [switched, setSwitched] = useState(false);
  if (!groups.length) return null;

  return (
    <Section
      id="works"
      title="Works"
      titleHref="/works/"
      // The strip arrives on its own (WorkList runs it back from its far
      // end), so the content column doesn't fade up. The line sits past the point where
      // RevealBlock starts turning this half of the page from black to grey
      // (65% for the block = ~78% for this section), so the slides don't
      // arrive in the dark.
      enterContent={false}
      enterLine={60}
      aside={
        groups.length > 1 && (
          <WorkTabs
            groups={groups}
            active={active}
            onChange={(index) => {
              setActive(index);
              setSwitched(true);
            }}
          />
        )
      }
    >
      {/* Every group is in the HTML, for crawlers that don't run JavaScript;
          the tabs only toggle `hidden`. The key remounts a slider when it is
          shown, so it measures its real width (it can't while hidden) and
          starts from the first slide again. */}
      {groups.map((group, i) => (
        <div key={group.label} hidden={i !== active}>
          <WorkList
            key={String(i === active)}
            list={group.items}
            entrance={switched ? "drop" : "rewind"}
          />
        </div>
      ))}
      <p className="enter-up mt-10 text-right [--enter-delay:400ms] lg:mt-16">
        <Link href="/works/" className="link-fill px-0.5 text-h5">
          所有作品 →
        </Link>
      </p>
    </Section>
  );
}
