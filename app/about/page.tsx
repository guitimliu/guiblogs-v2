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
    <PageShell label="About" crumbs={parentCrumbs} heading={page.title}>
      <JsonLd
        data={jsonLdGraph(profilePageSchema(), breadcrumbSchema(schemaCrumbs))}
      />
      <article
        className="enter-up prose max-w-[760px] [--enter-delay:100ms]"
        dangerouslySetInnerHTML={{ __html: page.html }}
      />
    </PageShell>
  );
}
