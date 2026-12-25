import type { Metadata } from "next";
import { SiteSearch } from "@/components/search/site-search";
import { PageShell } from "@/components/ui/page-shell";
import type { Crumb } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "搜尋",
  alternates: { canonical: "/search/" },
  // The results are filled in by the browser; there is nothing here to index.
  robots: { index: false, follow: true },
};

const crumbs: Crumb[] = [
  { name: "首頁", url: `${site.url}/` },
  { name: "搜尋", url: `${site.url}/search/` },
];

export default function SearchPage() {
  return (
    <PageShell label="Search" crumbs={crumbs}>
      <h1 className="sr-only">搜尋</h1>
      <SiteSearch />
    </PageShell>
  );
}
