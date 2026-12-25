import type { NextConfig } from "next";
import { withContentCollections } from "@content-collections/next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // `next dev` only serves its dev resources (HMR, client chunks) to the
  // host it was started on, localhost. Opening http://127.0.0.1:3000 counts
  // as another origin: the page then never hydrates and the intro curtain
  // only lifts through its 6s fallback.
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: __dirname,
  },
};

export default withContentCollections(nextConfig);
