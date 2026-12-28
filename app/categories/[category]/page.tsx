import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryNav } from "@/components/blog/category-nav";
import { JsonLd } from "@/components/json-ld";
import { BlogCardList, postToCard } from "@/components/ui/blog-card";
import { PageShell } from "@/components/ui/page-shell";
import { crumbs } from "@/lib/crumbs";
import { getAllCategories, getPostsByCategory } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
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
  const trail = crumbs.category(name);

  return (
    <PageShell
      label="Categories"
      labelHref="/categories/"
      crumbs={trail}
      heading={`${name}`}
      aside={<CategoryNav variant="column" className="hidden lg:block" active={name} />}
    >
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: `分類：${name}`, url }),
          breadcrumbSchema(trail),
        )}
      />
      {/* Small screens: the categories in a row above the list; from lg
          they are the column under the title (aside). */}
      <CategoryNav variant="row" className="enter-up lg:hidden" active={name} />
      <BlogCardList list={posts.map(postToCard)} />
    </PageShell>
  );
}
