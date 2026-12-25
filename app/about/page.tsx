import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allPages } from "content-collections";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/ui/page-shell";
import {
  breadcrumbSchema,
  type Crumb,
  jsonLdGraph,
  profilePageSchema,
} from "@/lib/schema";
import { SEARCH_TYPES } from "@/lib/search";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "關於我",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  const page = allPages.find((p) => p.slug === "about");
  if (!page) notFound();

  const parentCrumbs: Crumb[] = [{ name: "首頁", url: `${site.url}/` }];
  const schemaCrumbs: Crumb[] = [
    ...parentCrumbs,
    { name: "關於我", url: `${site.url}/about/` },
  ];

  return (
    <PageShell label="About" crumbs={schemaCrumbs} heading={page.title}>
      <JsonLd
        data={jsonLdGraph(profilePageSchema(), breadcrumbSchema(schemaCrumbs))}
      />
      <article
        className="enter-up prose max-w-[760px] [--enter-delay:100ms]"
        // In the site search as a 頁面 (scripts/build-search-index.mjs).
        data-pagefind-body
        data-pagefind-meta={`type:${SEARCH_TYPES.page}`}
        dangerouslySetInnerHTML={{ __html: page.html }}
      />
    </PageShell>
  );
}
