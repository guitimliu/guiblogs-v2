import type { Post } from "@/lib/posts";
import type { Crumb } from "@/lib/schema";
import { postUrl } from "@/lib/seo";
import { site } from "@/lib/site";

/**
 * The breadcrumb trail of every page, in one place: what each level is called
 * and what it sits under. Always in Chinese, also where the menu and the
 * page's title button are in English. Everything that lists posts (分類、標籤、
 * 歸檔) belongs to 部落格.
 *
 * Each trail is complete, current page last: it goes to both <Breadcrumbs>
 * (through PageShell) and breadcrumbSchema().
 */
const crumb = (name: string, path: string): Crumb => ({ name, url: `${site.url}${path}` });

const home = [crumb("首頁", "/")];
const blog = [...home, crumb("部落格", "/blog/")];
const tags = [...blog, crumb("標籤", "/tags/")];
// Straight under 部落格, without a 分類 level: the same step a post's trail has.
const category = (name: string) => [
  ...blog,
  crumb(name, `/categories/${encodeURIComponent(name)}/`),
];

export const crumbs = {
  works: [...home, crumb("作品", "/works/")],
  about: [...home, crumb("關於我", "/about/")],
  search: [...home, crumb("搜尋", "/search/")],
  blog,
  blogPage: (page: number) => [...blog, crumb(`第 ${page} 頁`, `/blog/page/${page}/`)],
  categories: [...blog, crumb("分類", "/categories/")],
  category,
  tags,
  tag: (name: string) => [...tags, crumb(`#${name}`, `/tags/${encodeURIComponent(name)}/`)],
  archives: [...blog, crumb("歸檔", "/archives/")],
  /** Under its first category, or right under 部落格 without one. */
  post: (post: Post) => [
    ...(post.categories[0] ? category(post.categories[0]) : blog),
    { name: post.title, url: postUrl(post) },
  ],
};
