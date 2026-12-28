import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Comments } from "@/components/comments";
import { JsonLd } from "@/components/json-ld";
import { ReadingBackground } from "@/components/reading-background";
import { Toc, TOC_LAYOUT } from "@/components/toc";
import { PageShell } from "@/components/ui/page-shell";
import { Tag } from "@/components/ui/tag";
import { getProfile } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getAdjacentPosts, getPostBySlug, getPublishedPosts } from "@/lib/posts";
import {
  blogPostingSchema,
  breadcrumbSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import {
  normalizeCover,
  postDescription,
  postUrl,
  toAbsoluteHttps,
} from "@/lib/seo";
import { SEARCH_TYPES } from "@/lib/search";
import { site } from "@/lib/site";
import { decodeParam } from "@/lib/slug";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(decodeParam(slug));
  if (!post) return {};
  const url = postUrl(post);
  const description = postDescription(post);
  const ogImage = normalizeCover(post.cover);
  return {
    title: post.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description,
      siteName: site.title,
      locale: "zh_TW",
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [`${site.url}/about/`],
      tags: post.tags,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const slug = decodeParam(rawSlug);
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(slug);
  const profile = getProfile();
  const primaryCategory = post.categories[0];
  const parentCrumbs: Crumb[] = [
    { name: "首頁", url: `${site.url}/` },
    ...(primaryCategory
      ? [
          {
            name: primaryCategory,
            url: `${site.url}/categories/${encodeURIComponent(primaryCategory)}/`,
          },
        ]
      : []),
  ];
  const schemaCrumbs: Crumb[] = [
    ...parentCrumbs,
    { name: post.title, url: postUrl(post) },
  ];

  return (
    <div className="relative">
      <ReadingBackground />
      <PageShell label="Blog" labelHref="/blog/" crumbs={schemaCrumbs}>
        <article className={post.toc.length > 0 ? TOC_LAYOUT : "max-w-[760px]"}>
          <JsonLd
            data={jsonLdGraph(
              blogPostingSchema(post),
              breadcrumbSchema(schemaCrumbs),
            )}
          />
          {/* Search (Pagefind) indexes the title and the body only; the date
              and the kind of result (see SEARCH_TYPES) come back with each hit. */}
          <header
            className="enter-up mb-10"
            data-pagefind-body
            data-pagefind-meta={`date:${post.date}`}
          >
            {/* One "key:value" per attribute — Pagefind doesn't split a list. */}
            <h1
              className="text-h3 leading-snug lg:text-h1 lg:leading-snug"
              data-pagefind-meta={`type:${SEARCH_TYPES.post}`}
              data-pagefind-filter={`type:${SEARCH_TYPES.post}`}
            >
              {post.title}
            </h1>
            <p className="mt-5 text-caption text-ink-muted" data-pagefind-ignore>
              <Link href="/about/" className="transition-colors hover:text-ink">
                {profile.name}
              </Link>
              <span className="mx-2 text-ink-30">·</span>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span className="mx-2 text-ink-30">/</span>
              {post.readingTimeMinutes} min
              {post.categories.length > 0 && (
                <>
                  <span className="mx-2 text-ink-30">·</span>
                  {post.categories.map((category, i) => (
                    <span key={category}>
                      {i > 0 && "、"}
                      <Link
                        href={`/categories/${category}/`}
                        className="transition-colors hover:text-ink"
                      >
                        {category}
                      </Link>
                    </span>
                  ))}
                </>
              )}
            </p>
            {post.cover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={toAbsoluteHttps(post.cover)}
                alt=""
                // First thing on the page and usually its largest element:
                // load it right away instead of lazily.
                fetchPriority="high"
                decoding="async"
                className="mt-8 aspect-[2/1] w-full rounded-field object-cover"
              />
            )}
          </header>

          <Toc entries={post.toc} />

          <div
            // White inline code: its usual grey is the page's own here.
            className="enter-up prose [--enter-delay:200ms] [--inline-code-bg:var(--color-paper)]"
            data-pagefind-body
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {post.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-3">
              {post.tags.map((tag) => (
                <li key={tag}>
                  <Tag href={`/tags/${tag}/`}>#{tag}</Tag>
                </li>
              ))}
            </ul>
          )}

          <nav
            aria-label="上下篇文章"
            className="mt-12 flex flex-col gap-4 border-t-2 border-ink pt-6 text-h6 leading-normal sm:flex-row sm:justify-between sm:gap-10"
          >
            {prev ? (
              <Link
                href={`/${prev.slug}/`}
                className="text-ink-muted transition-colors hover:text-ink sm:max-w-[45%]"
              >
                ← {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/${next.slug}/`}
                className="text-ink-muted transition-colors hover:text-ink sm:max-w-[45%] sm:text-right"
              >
                {next.title} →
              </Link>
            ) : (
              <span />
            )}
          </nav>

          <Comments
            identifier={`/${slug}/`}
            url={`${site.url}/${slug}/`}
            title={post.title}
          />
        </article>
      </PageShell>
    </div>
  );
}
