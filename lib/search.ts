/**
 * The kind shown on each search result. Not a category: it says which part
 * of the site the result belongs to. scripts/build-search-index.mjs writes
 * the same 作品 label for the works it adds to the index.
 */
export const SEARCH_TYPES = {
  post: "部落格",
  work: "作品",
  page: "頁面",
} as const;
