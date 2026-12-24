import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/ui/page-shell";
import { Tag } from "@/components/ui/tag";
import { getAllTags } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "標籤",
  alternates: { canonical: "/tags/" },
};

const parentCrumbs: Crumb[] = [{ name: "首頁", url: `${site.url}/` }];
const schemaCrumbs: Crumb[] = [
  ...parentCrumbs,
  { name: "標籤", url: `${site.url}/tags/` },
];

export default function TagsPage() {
  return (
    <PageShell label="Tags" crumbs={parentCrumbs} heading="標籤">
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "標籤", url: `${site.url}/tags/` }),
          breadcrumbSchema(schemaCrumbs),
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
