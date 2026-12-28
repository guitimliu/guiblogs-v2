import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allPages } from "content-collections";
import { JsonLd } from "@/components/json-ld";
import { Toc, TOC_LAYOUT } from "@/components/toc";
import { PageShell } from "@/components/ui/page-shell";
import { crumbs } from "@/lib/crumbs";
import {
  breadcrumbSchema,
  jsonLdGraph,
  profilePageSchema,
} from "@/lib/schema";
import { SEARCH_TYPES } from "@/lib/search";

export const metadata: Metadata = {
  title: "關於我",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  const page = allPages.find((p) => p.slug === "about");
  if (!page) notFound();

  return (
    <PageShell label="About" crumbs={crumbs.about} heading={page.title}>
      <JsonLd
        data={jsonLdGraph(profilePageSchema(), breadcrumbSchema(crumbs.about))}
      />
      <div className={page.toc.length > 0 ? TOC_LAYOUT : "max-w-[760px]"}>
        {/* Above the text on small screens, beside it from 1200px. */}
        <Toc entries={page.toc} />
        <article
          className="enter-up prose [--enter-delay:100ms]"
          // In the site search as a 頁面 (scripts/build-search-index.mjs).
          data-pagefind-body
          data-pagefind-meta={`type:${SEARCH_TYPES.page}`}
          data-pagefind-filter={`type:${SEARCH_TYPES.page}`}
          dangerouslySetInnerHTML={{ __html: page.html }}
        />
      </div>
    </PageShell>
  );
}
