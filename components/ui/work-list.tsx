"use client";

import { Scrollbar } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/scrollbar";
import { CursorLabel } from "@/components/ui/cursor-label";
import { Icon } from "@/components/ui/icon";
import { LazyVideo } from "@/components/ui/lazy-video";

export type WorkItem = {
  name: string;
  role?: string;
  image: string;
  video?: string;
  url?: string;
};

export type WorkGroup = { label: string; items: WorkItem[] };

/** Category switch shown next to the Works title. */
export function WorkTabs({
  groups,
  active,
  onChange,
}: {
  groups: WorkGroup[];
  active: number;
  onChange: (index: number) => void;
}) {
  // The tabs come in one after the other, once the section title has turned
  // upright (--enter-base is that wait).
  return (
    <ul className="enter-each flex gap-5 [--enter-base:280ms] lg:flex-col lg:gap-3">
      {groups.map((group, i) => (
        <li key={group.label} className="enter-up">
          <button
            type="button"
            aria-pressed={i === active}
            onClick={() => onChange(i)}
            className={`flex cursor-pointer items-center gap-1 whitespace-nowrap text-h5 transition-colors duration-300 lg:text-h4 ${
              i === active ? "text-ink" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Icon
              name="arrow-right"
              className={`size-6 lg:size-[30px] ${i === active ? "" : "text-ink-10"}`}
            />
            {group.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Horizontal, draggable strip of works with a thin progress scrollbar.
 *
 * How it arrives: "rewind" (the default, for the first time it is seen) —
 * the strip is already full, showing the works half-way along, and runs
 * back to the first; "rise" (after a tab switch) — the works come up a short way,
 * one after the other, like everything else on the site, without crossing
 * the screen again.
 */
export function WorkList({
  list,
  entrance = "rewind",
}: {
  list: WorkItem[];
  entrance?: "rewind" | "rise";
}) {
  return (
    <CursorLabel label="Drag">
    <Swiper
      className="work-list w-full"
      slidesPerView="auto"
      spaceBetween={24}
      modules={[Scrollbar]}
      scrollbar={{ draggable: true }}
      onSwiper={(swiper) => {
        if (entrance !== "rewind") return;
        // maxTranslate is negative: the offset that shows the last slide.
        // Half of it is the middle of the strip, where the run starts.
        swiper.wrapperEl.style.setProperty("--rewind-from", `${swiper.maxTranslate() / 2}px`);
        swiper.wrapperEl.classList.add("enter-rewind");
        // The scrollbar's handle makes the same trip: it starts half-way
        // along its track and comes back with the strip.
        const { el: track, dragEl: handle } = swiper.scrollbar;
        if (track && handle) {
          handle.style.setProperty(
            "--rewind-from",
            `${(track.offsetWidth - handle.offsetWidth) / 2}px`,
          );
          handle.classList.add("enter-rewind");
        }
      }}
    >
      {list.map((item, i) => (
        <SwiperSlide key={item.name} className="!w-[257px] lg:!w-[416px]">
          <figure
            // Over a slide that opens a site the cursor says "View"; it goes
            // back to "Drag" while the strip is being dragged.
            data-cursor-label={item.url ? "View" : undefined}
            className={`group relative flex flex-col items-center gap-5 ${
              entrance === "rise" ? "enter-rise" : ""
            }`}
            // One after the other; capped so slides far off-screen don't wait.
            style={{ "--enter-delay": `${Math.min(i, 4) * 50}ms` } as React.CSSProperties}
          >
            {/* A plain rounded rectangle so the whole thumbnail shows. Most
                thumbnails are between 16:9 and 2:1; 1.9:1 keeps the wide,
                text-heavy ones uncropped. */}
            <div className="aspect-[1.9/1] w-full overflow-hidden rounded-field">
              {item.video ? (
                <LazyVideo
                  src={item.video}
                  poster={item.image}
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              )}
            </div>
            <figcaption className="flex flex-col items-center gap-2 text-center text-h5 lg:text-h4">
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="after:absolute after:inset-0 after:content-['']"
                >
                  {item.name}
                </a>
              ) : (
                item.name
              )}
              {item.role && (
                <span className="text-caption text-ink-muted lg:text-body">
                  {item.role}
                </span>
              )}
            </figcaption>
          </figure>
        </SwiperSlide>
      ))}
    </Swiper>
    </CursorLabel>
  );
}
