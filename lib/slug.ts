// Route params arrive percent-encoded for non-ASCII (CJK tag/category names)
// under static export; decode before comparing against display names.
export function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// `next dev` checks the requested param against generateStaticParams() (a
// requirement of `output: "export"`), and for non-ASCII names it does so
// sometimes with the decoded name and sometimes with the percent-encoded
// one, so a CJK tag or category page fails at random with "missing param".
// In development, offer both spellings. The export build keeps the plain
// names only — otherwise every such page would be written out twice.
export function staticParamNames(names: string[]): string[] {
  if (process.env.NODE_ENV !== "development") return names;
  return [...new Set(names.flatMap((name) => [name, encodeURIComponent(name)]))];
}
