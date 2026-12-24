const PAIRS = [
  ["var(--color-blob-1a)", "var(--color-blob-1b)"],
  ["var(--color-blob-2a)", "var(--color-blob-2b)"],
  ["var(--color-blob-3a)", "var(--color-blob-3b)"],
  ["var(--color-blob-4a)", "var(--color-blob-4b)"],
] as const;

export const BLOB_VARIANTS = PAIRS.length;

/** Stable 0..3 variant from any string (post slug, title…). */
export function blobVariantFor(key: string): number {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return hash % PAIRS.length;
}

/**
 * The soft colour cloud from the Tools card. Absolutely positioned; the
 * parent needs `relative overflow-hidden`.
 */
export function GradientBlob({
  variant = 0,
  className = "-left-[46px] -top-[47px] h-[168px] w-[271px]",
}: {
  variant?: number;
  className?: string;
}) {
  const [from, to] = PAIRS[variant % PAIRS.length];
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-[50%] opacity-80 blur-[50px] ${className}`}
      style={{ backgroundImage: `linear-gradient(180deg, ${from}, ${to})` }}
    />
  );
}
