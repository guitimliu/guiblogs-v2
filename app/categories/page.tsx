import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageShell } from "@/components/ui/page-shell";
import { Tag } from "@/components/ui/tag";
import { getAllCategories } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "分類",
  alternates: { canonical: "/categories/" },
};

const parentCrumbs: Crumb[] = [{ name: "首頁", url: `${site.url}/` }];
const schemaCrumbs: Crumb[] = [
  ...parentCrumbs,
  { name: "分類", url: `${site.url}/categories/` },
];

export default function CategoriesPage() {
  return (
    <PageShell label="Categories" crumbs={parentCrumbs} heading="分類">
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "分類", url: `${site.url}/categories/` }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <ul className="enter-up flex flex-wrap gap-3 [--enter-delay:100ms]">
        {getAllCategories().map(({ name, count }) => (
          <li key={name}>
            <Tag href={`/categories/${name}/`} count={count}>
              {name}
            </Tag>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
