import { GradientBlob } from "@/components/ui/gradient-blob";
import { Icon } from "@/components/ui/icon";

export type ToolCardData = {
  title: string;
  desc: string;
  url: string;
};

// Hover-in takes 450ms, hover-out 300ms: the base duration applies on the way
// out, the group-hover one on the way in. Everything shares one curve so the
// fill, the text and the button read as a single move.
const motion =
  "duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:duration-[450ms] group-focus-visible:duration-[450ms] motion-reduce:transition-none";

/**
 * Numbered card with a colour cloud in the corner. On hover a black bar grows
 * across the lower half from the left (the same move as the nav links) while
 * the description hands over to "Try!".
 */
export function ToolCard({ data, index }: { data: ToolCardData; index: number }) {
  return (
    // The whole card is the link, so the pointer cursor and the hover cover
    // every pixel of it without any stretched-overlay tricks.
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative isolate flex h-[194px] flex-col justify-between overflow-hidden rounded-card border-2 border-ink bg-paper lg:h-[256px]"
    >
      <GradientBlob
        variant={index}
        className="-left-[46px] -top-[47px] -z-10 h-[168px] w-[271px]"
      />
      <div className="px-4 lg:px-6">
        <div className="flex items-center justify-between gap-4 border-b-2 border-ink pb-4 pt-6 lg:pb-6 lg:pt-8">
          <h3 className="truncate text-h5 lg:text-h4">{data.title}</h3>
          <span className="text-h2 font-normal lg:text-h1 lg:font-normal lg:tracking-[0.03em]">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>
      </div>
      <div className="relative isolate flex items-center gap-5 p-4 lg:px-6 lg:py-5">
        <span
          aria-hidden
          className={`absolute inset-0 -z-10 origin-left scale-x-0 bg-ink transition-transform group-hover:scale-x-100 group-focus-visible:scale-x-100 ${motion}`}
        />
        <div className="relative min-w-0 flex-1 text-caption lg:text-body">
          <p
            className={`line-clamp-2 text-ink-muted transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0 ${motion}`}
          >
            {data.desc}
          </p>
          <span
            aria-hidden
            className={`absolute left-0 top-1/2 -translate-x-4 -translate-y-1/2 text-paper opacity-0 transition-[opacity,translate] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 ${motion}`}
          >
            Try!
          </span>
        </div>
        <span
          className={`flex shrink-0 rounded-full border border-ink p-3 transition-colors group-hover:bg-paper group-focus-visible:bg-paper ${motion}`}
        >
          <Icon name="arrow-forward" className="size-7" />
        </span>
      </div>
    </a>
  );
}

export function ToolCardList({ list }: { list: ToolCardData[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {list.map((item, i) => (
        <div
          key={item.url}
          data-enter-on-view
          className={`enter-up ${i % 2 === 1 ? "lg:[--enter-delay:120ms]" : ""}`}
        >
          <ToolCard data={item} index={i} />
        </div>
      ))}
    </div>
  );
}
