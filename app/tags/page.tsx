import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/ui/page-shell";
import { Tag } from "@/components/ui/tag";
import { crumbs } from "@/lib/crumbs";
import { getAllTags } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "標籤",
  alternates: { canonical: "/tags/" },
};

export default function TagsPage() {
  return (
    <PageShell label="Tags" crumbs={crumbs.tags} heading="標籤">
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "標籤", url: `${site.url}/tags/` }),
          breadcrumbSchema(crumbs.tags),
        )}
      />
      <ul className="enter-up flex flex-wrap gap-3 [--enter-delay:100ms]">
        {getAllTags().map(({ name, count }) => (
          <li key={name}>
            <Tag href={`/tags/${name}/`} count={count}>
              #{name}
            </Tag>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
