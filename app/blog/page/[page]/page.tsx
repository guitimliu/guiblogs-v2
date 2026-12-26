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

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: getTotalPages() - 1 }, (_, i) => ({
    page: String(i + 2),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  return {
    title: `Blog — 第 ${page} 頁`,
    alternates: { canonical: `/blog/page/${page}/` },
  };
}

export default async function BlogPagePage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const current = Number(page);
  const pageUrl = `${site.url}/blog/page/${current}/`;
  const parentCrumbs: Crumb[] = [
    { name: "首頁", url: `${site.url}/` },
    { name: "Blog", url: `${site.url}/blog/` },
  ];
  const schemaCrumbs: Crumb[] = [
    ...parentCrumbs,
    { name: `第 ${current} 頁`, url: pageUrl },
  ];
  return (
    <PageShell
      label="Blog"
      labelHref="/blog/"
      crumbs={schemaCrumbs}
      aside={<CategoryNav variant="column" className="hidden lg:block" />}
    >
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: `Blog — 第 ${current} 頁`, url: pageUrl }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <h1 className="sr-only">Blog — 第 {current} 頁</h1>
      {/* Small screens: the categories in a row above the list; from lg
          they are the column under the title (aside). */}
      <CategoryNav variant="row" className="enter-up mb-8 lg:hidden" />
      <BlogCardList list={getPostsPage(current).map(postToCard)} />
      <Pagination current={current} total={getTotalPages()} basePath={site.blogBasePath} />
    </PageShell>
  );
}
