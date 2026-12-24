#!/usr/bin/env node
// 把 Noto Sans TC 的 @font-face 宣告從「會擋住首次繪製」的 CSS 搬到獨立檔案。
//
// next/font 會把每個 unicode-range 切片各產生一條 @font-face，三個字重共三百多條、
// 約 300 KB，全部放在 <head> 的樣式表裡，瀏覽器要等它下載完才畫第一個畫面。
// 這支腳本在 build 之後：
//   1. 把這些宣告抽出來，寫成 out/_next/static/chunks/noto-sans-tc.<hash>.css
//   2. 從原本的 CSS 檔移除（保留 fallback 字體與 --font-cjk 變數）
//   3. 把 HTML／RSC payload 裡的佔位字串換成實際的 hash
// 新檔案由 app/layout.tsx 的 bootScript 動態插入，不會擋繪製。
// 只影響 `pnpm build` 的輸出；`pnpm dev` 維持 next/font 原本的行為。
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");
const chunksDir = join(outDir, "_next", "static", "chunks");

// 與 app/layout.tsx 的 CJK_CSS_PLACEHOLDER 一致。長度固定 8，跟 hash 等長，
// 替換後不會改變 RSC payload 裡任何以長度標記的字串。
const PLACEHOLDER = "CJKHASH0";
const FACE = /@font-face\{[^}]*font-family:Noto Sans TC;[^}]*\}/g;

let faces = "";
for (const name of readdirSync(chunksDir)) {
  if (!name.endsWith(".css") || name.startsWith("noto-sans-tc.")) continue;
  const file = join(chunksDir, name);
  const css = readFileSync(file, "utf8");
  const found = css.match(FACE);
  if (!found) continue;
  faces += found.join("");
  writeFileSync(file, css.replace(FACE, ""));
}

if (!faces) {
  console.error("defer-cjk-font-css：找不到 Noto Sans TC 的 @font-face，build 輸出的結構可能變了");
  process.exit(1);
}

const hash = createHash("sha256").update(faces).digest("hex").slice(0, PLACEHOLDER.length);
writeFileSync(join(chunksDir, `noto-sans-tc.${hash}.css`), faces);

let replaced = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path);
    } else if (/\.(html|txt)$/.test(name)) {
      const text = readFileSync(path, "utf8");
      if (!text.includes(PLACEHOLDER)) continue;
      writeFileSync(path, text.replaceAll(PLACEHOLDER, hash));
      replaced++;
    }
  }
};
walk(outDir);

if (!replaced) {
  console.error("defer-cjk-font-css：沒有任何頁面含有佔位字串，中文字體不會被載入");
  process.exit(1);
}

console.log(
  `已將中文字體宣告（${Math.round(faces.length / 1024)} KB）移出阻擋繪製的 CSS，更新 ${replaced} 個檔案`,
);
