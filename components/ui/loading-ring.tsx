import { CURTAIN_RING_PATHS } from "@/components/ui/curtain-ring-paths";

/** The intro curtain's spinning "GUI BLOG×" ring, as a loading indicator. */
export function LoadingRing({
  label,
  className = "size-[108px]",
}: {
  /** What is loading, for screen readers. */
  label: string;
  className?: string;
}) {
  return (
    <div className="flex animate-[page-in_300ms_ease-out] justify-center text-ink motion-reduce:animate-none">
      <span className="sr-only">{label}</span>
      <svg
        aria-hidden
        viewBox="0 0 160 160"
        fill="currentColor"
        className={`animate-[curtain-spin_2.4s_linear_infinite] motion-reduce:animate-none ${className}`}
      >
        {CURTAIN_RING_PATHS.map((d) => (
          <path key={d.slice(0, 40)} d={d} />
        ))}
      </svg>
    </div>
  );
}
