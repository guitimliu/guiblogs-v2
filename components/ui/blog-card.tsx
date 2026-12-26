import { CursorLabel } from "@/components/ui/cursor-label";
import Link from "next/link";
import { GradientBlob, blobVariantFor } from "@/components/ui/gradient-blob";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/posts";
import { postDescription, toAbsoluteHttps } from "@/lib/seo";

export type BlogCardData = {
  title: string;
  href: string;
  desc?: string;
  image?: string;
  /** Shown inside the placeholder cover when there is no image. */
  label?: string;
  date?: string;
};

export function postToCard(post: Post): BlogCardData {
  return {
    title: post.title,
    href: `/${post.slug}/`,
    desc: postDescription(post),
    image: post.cover ? toAbsoluteHttps(post.cover) : undefined,
    label: post.categories[0] ?? post.tags[0],
    date: post.date,
  };
}

/** Cover image, title and a two-line excerpt. The whole card is one link. */
export function BlogCard({ data }: { data: BlogCardData }) {
  return (
    <article className="group relative flex flex-col gap-5">
      <div className="relative aspect-[2/1] w-full overflow-hidden rounded-field">
        {data.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={data.image}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="relative size-full overflow-hidden rounded-field border-2 border-ink bg-paper">
            {/* The frame stays put and what is in it grows, like a photo
                cover does. The cloud is blurred, so its own growth barely
                shows: the label moving with it is what the eye catches. */}
            <div className="absolute inset-0 flex items-end p-4 transition-transform duration-300 group-hover:scale-105 lg:p-6">
              <GradientBlob
                variant={blobVariantFor(data.href)}
                className="-left-[10%] -top-[30%] h-[110%] w-[70%] transition-transform duration-300 group-hover:scale-110"
              />
              {data.label && (
                <span className="relative text-h4 lg:text-h2 lg:font-normal">
                  {data.label}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3">
        {data.date && (
          <time dateTime={data.date} className="text-caption text-ink-muted">
            {formatDate(data.date)}
          </time>
        )}
        <h2 className="text-h5 lg:text-h4">
          <Link
            href={data.href}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {data.title}
          </Link>
        </h2>
        {data.desc && (
          <p className="line-clamp-2 text-caption text-ink-muted lg:text-body">
            {data.desc}
          </p>
        )}
      </div>
    </article>
  );
}

/**
 * Two staggered columns on desktop (the right one sits 60px lower), a single
 * column on mobile. Cards keep reading order: left, right, left, right…
 * They come in a row at a time (data-enter-rows, see enter-on-view.tsx).
 */
export function BlogCardList({
  list,
  cursorLabel,
}: {
  list: BlogCardData[];
  /** Over a card the mouse pointer becomes a round label with this word
      (the home page uses it; the list pages keep the plain pointer). */
  cursorLabel?: string;
}) {
  return (
    <div
      data-enter-rows
      className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-6 lg:pb-[60px]"
    >
      {list.map((item, i) => (
        <div
          key={item.href}
          className={i % 2 === 1 ? "lg:translate-y-[60px]" : undefined}
        >
          {/* The stagger offset above uses `translate`, and so does the
              enter animation — they have to live on separate elements. */}
          <div
            data-enter-on-view
            data-enter-images
            className="enter-up"
          >
            {cursorLabel ? (
              <CursorLabel label={cursorLabel}>
                <BlogCard data={item} />
              </CursorLabel>
            ) : (
              <BlogCard data={item} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
