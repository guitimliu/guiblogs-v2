import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { BlogCardList, postToCard } from "@/components/ui/blog-card";
import { PageShell } from "@/components/ui/page-shell";
import { Pagination } from "@/components/ui/pagination";
import { getPostsPage, getTotalPages } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  alternates: { canonical: "/blog/" },
};

const parentCrumbs: Crumb[] = [{ name: "首頁", url: `${site.url}/` }];
const schemaCrumbs: Crumb[] = [
  ...parentCrumbs,
  { name: "Blog", url: `${site.url}/blog/` },
];

export default function BlogIndexPage() {
  return (
    <PageShell label="Blog" crumbs={parentCrumbs}>
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "Blog", url: `${site.url}/blog/` }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <h1 className="sr-only">Blog</h1>
      <BlogCardList list={getPostsPage(1).map(postToCard)} />
      <Pagination current={1} total={getTotalPages()} basePath={site.blogBasePath} />
    </PageShell>
  );
}
