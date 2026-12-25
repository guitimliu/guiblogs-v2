import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { Icon } from "@/components/ui/icon";
import { PageShell } from "@/components/ui/page-shell";
import { formatMonthDay } from "@/lib/format";
import { getArchives } from "@/lib/posts";
import {
  breadcrumbSchema,
  collectionPageSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "歸檔",
  alternates: { canonical: "/archives/" },
};

const parentCrumbs: Crumb[] = [{ name: "首頁", url: `${site.url}/` }];
const schemaCrumbs: Crumb[] = [
  ...parentCrumbs,
  { name: "歸檔", url: `${site.url}/archives/` },
];

export default function ArchivesPage() {
  return (
    <PageShell label="Archives" crumbs={schemaCrumbs} heading="歸檔">
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "歸檔", url: `${site.url}/archives/` }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <div className="flex flex-col gap-20 lg:gap-[120px]">
        {getArchives().map(({ year, posts }) => (
          <section key={year} className="enter-up flex flex-col gap-5" data-enter-on-view>
            <h2 className="text-h2 font-normal lg:text-h1 lg:font-normal">
              {year}
            </h2>
            <ul>
              {posts.map((post) => (
                <li key={post.slug} className="pt-5">
                  <Link
                    href={`/${post.slug}/`}
                    // Every post is listed here; don't prefetch them all.
                    prefetch={false}
                    className="group flex gap-3 border-b-2 border-ink pb-5"
                  >
                    <Icon
                      name="arrow-forward"
                      className="size-6 transition-transform duration-300 group-hover:translate-x-1"
                    />
                    <span className="min-w-0 flex-1 text-h6 leading-normal lg:text-h5 lg:leading-normal">
                      {post.title}
                    </span>
                    <time
                      dateTime={post.date}
                      className="shrink-0 text-h6 leading-normal text-ink-muted lg:text-h5 lg:leading-normal"
                    >
                      {formatMonthDay(post.date)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
}
