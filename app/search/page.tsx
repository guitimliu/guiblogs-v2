import type { Metadata } from "next";
import { SiteSearch } from "@/components/search/site-search";
import { PageShell } from "@/components/ui/page-shell";
import { crumbs } from "@/lib/crumbs";

export const metadata: Metadata = {
  title: "搜尋",
  alternates: { canonical: "/search/" },
  // The results are filled in by the browser; there is nothing here to index.
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <PageShell label="Search" crumbs={crumbs.search}>
      <h1 className="sr-only">搜尋</h1>
      <SiteSearch />
    </PageShell>
  );
}
