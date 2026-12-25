import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { WorksIndex } from "@/components/works/works-index";
import { getWorkGroups } from "@/lib/data";
import {
  breadcrumbSchema,
  collectionPageSchema,
  type Crumb,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Works",
  alternates: { canonical: "/works/" },
};

const parentCrumbs: Crumb[] = [{ name: "首頁", url: `${site.url}/` }];
const schemaCrumbs: Crumb[] = [
  ...parentCrumbs,
  { name: "Works", url: `${site.url}/works/` },
];

export default function WorksPage() {
  return (
    <WorksIndex groups={getWorkGroups()} crumbs={parentCrumbs}>
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "Works", url: `${site.url}/works/` }),
          breadcrumbSchema(schemaCrumbs),
        )}
      />
      <h1 className="sr-only">Works</h1>
    </WorksIndex>
  );
}
