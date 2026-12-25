import type { WorkItem } from "@/components/ui/work-list";

/**
 * Thumbnail, name and role of one work — the same content as a slide in
 * WorkList, laid out like a BlogCard. The whole card is one outbound link.
 */
export function WorkCard({ data }: { data: WorkItem }) {
  const media =
    "size-full object-cover transition-transform duration-300 group-hover:scale-105";
  return (
    <article className="group relative flex flex-col gap-5">
      {/* Same 1.9:1 frame as the home slider, so thumbnails aren't cropped. */}
      <div className="aspect-[1.9/1] w-full overflow-hidden rounded-field">
        {data.video ? (
          <video
            src={data.video}
            poster={data.image}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            className={media}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={data.image} alt="" loading="lazy" className={media} />
        )}
      </div>
      <div className="flex flex-col gap-3">
        <h3 className="text-h5 lg:text-h4">
          {data.url ? (
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="after:absolute after:inset-0 after:content-['']"
            >
              {data.name}
            </a>
          ) : (
            data.name
          )}
        </h3>
        {data.role && (
          <p className="text-caption text-ink-muted lg:text-body">{data.role}</p>
        )}
      </div>
    </article>
  );
}

/**
 * The BlogCardList grid for works: two staggered columns on desktop (the
 * right one sits 60px lower), a single column on mobile.
 */
export function WorkCardList({ list }: { list: WorkItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-6 lg:pb-[60px]">
      {list.map((item, i) => (
        <div
          key={item.name}
          className={i % 2 === 1 ? "lg:translate-y-[60px]" : undefined}
        >
          {/* The stagger offset and the enter animation both use `translate`,
              so they live on separate elements (as in BlogCardList). */}
          <div
            data-enter-on-view
            data-enter-images
            className={`enter-up ${i % 2 === 1 ? "lg:[--enter-delay:120ms]" : ""}`}
          >
            <WorkCard data={item} />
          </div>
        </div>
      ))}
    </div>
  );
}
