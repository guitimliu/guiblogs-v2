import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryNav } from "@/components/blog/category-nav";
import { JsonLd } from "@/components/json-ld";
import { BlogCardList, postToCard } from "@/components/ui/blog-card";
import { PageShell } from "@/components/ui/page-shell";
import { getAllCategories, getPostsByCategory } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";
import { decodeParam, staticParamNames } from "@/lib/slug";

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParamNames(getAllCategories().map(({ name }) => name)).map((category) => ({
    category,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const name = decodeParam(category);
  return {
    title: `分類：${name}`,
    alternates: { canonical: `/categories/${encodeURIComponent(name)}/` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const name = decodeParam(category);
  const posts = getPostsByCategory(name);
  if (posts.length === 0) notFound();

  const url = `${site.url}/categories/${encodeURIComponent(name)}/`;
  const parentCrumbs: Crumb[] = [
    { name: "首頁", url: `${site.url}/` },
    { name: "分類", url: `${site.url}/categories/` },
  ];
  const schemaCrumbs: Crumb[] = [...parentCrumbs, { name, url }];

  return (
    <PageShell
      label="Categories"
      labelHref="/categories/"
      crumbs={schemaCrumbs}
      heading={`${name}`}
      aside={<CategoryNav variant="column" className="hidden lg:block" active={name} />}
    >
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: `分類：${name}`, url }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      {/* Small screens: the categories in a row above the list; from lg
          they are the column under the title (aside). */}
      <CategoryNav variant="row" className="enter-up mb-8 lg:hidden" active={name} />
      <BlogCardList list={posts.map(postToCard)} />
    </PageShell>
  );
}
