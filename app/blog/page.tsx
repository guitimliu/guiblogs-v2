import type { Metadata } from "next";
import { CategoryNav } from "@/components/blog/category-nav";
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
    <PageShell
      label="Blog"
      crumbs={schemaCrumbs}
      aside={<CategoryNav variant="column" className="hidden lg:block" />}
    >
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "Blog", url: `${site.url}/blog/` }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <h1 className="sr-only">Blog</h1>
      {/* Small screens: the categories in a row above the list; from lg
          they are the column under the title (aside). */}
      <CategoryNav variant="row" className="enter-up mb-8 lg:hidden" />
      <BlogCardList list={getPostsPage(1).map(postToCard)} />
      <Pagination current={1} total={getTotalPages()} basePath={site.blogBasePath} />
    </PageShell>
  );
}
