import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { BlogCardList, postToCard } from "@/components/ui/blog-card";
import { PageShell } from "@/components/ui/page-shell";
import { getAllTags, getPostsByTag } from "@/lib/posts";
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
  return staticParamNames(getAllTags().map(({ name }) => name)).map((tag) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  const name = decodeParam(tag);
  return {
    title: `標籤：${name}`,
    alternates: { canonical: `/tags/${encodeURIComponent(name)}/` },
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag } = await params;
  const name = decodeParam(tag);
  const posts = getPostsByTag(name);
  if (posts.length === 0) notFound();

  const url = `${site.url}/tags/${encodeURIComponent(name)}/`;
  const parentCrumbs: Crumb[] = [
    { name: "首頁", url: `${site.url}/` },
    { name: "標籤", url: `${site.url}/tags/` },
  ];
  const schemaCrumbs: Crumb[] = [...parentCrumbs, { name: `#${name}`, url }];

  return (
    <PageShell
      label="Tags"
      labelHref="/tags/"
      crumbs={schemaCrumbs}
      heading={`#${name}`}
    >
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: `標籤：${name}`, url }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <BlogCardList list={posts.map(postToCard)} />
    </PageShell>
  );
}
