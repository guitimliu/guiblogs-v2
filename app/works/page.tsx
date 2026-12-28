import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { WorksIndex } from "@/components/works/works-index";
import { crumbs } from "@/lib/crumbs";
import { getWorkGroups } from "@/lib/data";
import {
  breadcrumbSchema,
  collectionPageSchema,
  jsonLdGraph,
} from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Works",
  alternates: { canonical: "/works/" },
};

export default function WorksPage() {
  return (
    <WorksIndex groups={getWorkGroups()} crumbs={crumbs.works}>
      <JsonLd
        data={jsonLdGraph(
          collectionPageSchema({ name: "Works", url: `${site.url}/works/` }),
          breadcrumbSchema(crumbs.works),
        )}
      />
      <h1 className="sr-only">Works</h1>
    </WorksIndex>
  );
}
