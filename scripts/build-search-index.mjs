// Builds the Pagefind search index from the static export.
//
// The index is written to public/pagefind and copied to out/pagefind:
// - out/pagefind is what gets deployed;
// - public/pagefind (git-ignored) lets `pnpm dev` serve the same index, so
//   search works in development after one build.
//
// What goes in:
// - pages that mark their content with data-pagefind-body: the posts
//   (部落格) and the About page (頁面);
// - the works (作品). They have no page of their own, only a card that links
//   to the live site, so each one is added as its own record pointing there.
import { cpSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import * as pagefind from "pagefind";

const root = process.cwd();
const site = path.join(root, "out");
const devCopy = path.join(root, "public", "pagefind");
const deployed = path.join(site, "pagefind");

const { index, errors } = await pagefind.createIndex();
if (!index) throw new Error(`Pagefind 無法啟動：${errors.join("; ")}`);

const added = await index.addDirectory({ path: site });
if (added.errors.length) throw new Error(added.errors.join("; "));

// Keep the label in step with SEARCH_TYPES.work in lib/search.ts.
const WORK_TYPE = "作品";
const works = JSON.parse(readFileSync(path.join(root, "content/data/works.json"), "utf8"));
for (const work of works) {
  const record = await index.addCustomRecord({
    url: work.url || "/works/",
    content: [work.title, work.role].filter(Boolean).join(" "),
    language: "zh-tw",
    meta: { title: work.title, type: WORK_TYPE },
    filters: { type: [WORK_TYPE] },
  });
  if (record.errors.length) throw new Error(record.errors.join("; "));
}

rmSync(devCopy, { recursive: true, force: true });
const written = await index.writeFiles({ outputPath: devCopy });
if (written.errors.length) throw new Error(written.errors.join("; "));
await pagefind.close();

// `next build` has already copied the previous public/pagefind into out/.
rmSync(deployed, { recursive: true, force: true });
cpSync(devCopy, deployed, { recursive: true });

console.log(
  `已建立搜尋索引（掃描 ${added.page_count} 個頁面，收錄有 data-pagefind-body 的文章與頁面，另加 ${works.length} 個作品）`,
);
