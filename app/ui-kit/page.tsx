import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BlogCardList, type BlogCardData } from "@/components/ui/blog-card";
import { BLOB_VARIANTS, GradientBlob } from "@/components/ui/gradient-blob";
import { Icon, ICON_NAMES } from "@/components/ui/icon";
import { InputField } from "@/components/ui/input-field";
import { ExperienceItem, ListGroup, SkillItem } from "@/components/ui/list";
import { Pagination } from "@/components/ui/pagination";
import { ScrollRing } from "@/components/ui/scroll-ring";
import { SiteTitle } from "@/components/ui/site-title";
import { Container } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import { TitleButton } from "@/components/ui/title-button";
import { ToolCardList } from "@/components/ui/tool-card";
import { WorkCardList } from "@/components/ui/work-card";
import { WorkList } from "@/components/ui/work-list";
import { getWorks } from "@/lib/data";

export const metadata: Metadata = {
  title: "UI Kit",
  robots: { index: false, follow: false },
};

const colors = [
  { name: "ink", className: "bg-ink", value: "#111111" },
  { name: "ink-50", className: "bg-ink-50", value: "#111111 / 50%" },
  { name: "ink-30", className: "bg-ink-30", value: "#111111 / 30%" },
  { name: "ink-10", className: "bg-ink-10", value: "#111111 / 10%" },
  { name: "paper", className: "bg-paper", value: "#FFFFFF" },
  { name: "surface", className: "bg-surface", value: "#F4F4F4" },
];

const type = [
  { name: "text-h1", className: "text-h1", spec: "40 / 1.2 / 500 / 5%" },
  { name: "text-h2", className: "text-h2", spec: "32 / 1.2 / 500 / 3%" },
  { name: "text-h3", className: "text-h3", spec: "28 / 1.2 / 500 / 3%" },
  { name: "text-h4", className: "text-h4", spec: "24 / 1.2 / 500 / 3%" },
  { name: "text-h5", className: "text-h5", spec: "20 / 1.2 / 500 / 3%" },
  { name: "text-h6", className: "text-h6", spec: "16 / 1.2 / 500 / 3%" },
  { name: "text-body", className: "text-body", spec: "16 / 1.5 / 400 / 3%" },
  { name: "text-caption", className: "text-caption", spec: "14 / 1.5 / 400 / 3%" },
];

const sampleCards: BlogCardData[] = [
  {
    title: "有封面圖的文章卡片",
    href: "/ui-kit/#card-1",
    desc: "封面圖 2:1、圓角 12px；標題在桌機是 H4、手機是 H5；摘要最多兩行，超過就截斷。整張卡片都是連結。",
    image: "/works/nmth.webp",
    date: "2026-12-25T00:00:00.000Z",
  },
  {
    title: "沒有封面圖時用色塊當預設封面",
    href: "/ui-kit/#card-2",
    desc: "色塊沿用 Tools 卡片的漸層，顏色由文章網址決定，所以同一篇文章每次都是同一個顏色。",
    label: "JavaScript",
    date: "2026-12-24T00:00:00.000Z",
  },
];

const sampleTools = [
  { title: "抽籤系統", desc: "試試看利用抽籤系統，抽出幸運得主！", url: "#tool-1" },
  { title: "QR Code 產生器", desc: "利用 QRcode 產生器，輕鬆分享您的連結或網頁！", url: "#tool-2" },
  { title: "30 天打造技術部落格", desc: "想要打造技術部落格？試試 Hexo 吧！這裡有完整教學內容。", url: "#tool-3" },
  { title: "第四種配色", desc: "卡片配色四種一輪，依序循環。", url: "#tool-4" },
];

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t-2 border-ink pt-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-h3">{title}</h2>
        {note && <p className="text-body text-ink-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

export default function UiKitPage() {
  const works = getWorks()
    .slice(0, 5)
    .map((work) => ({
      name: work.title,
      role: work.role,
      image: work.image,
      url: work.url || undefined,
    }));

  return (
    <Container className="flex flex-col gap-20 pb-24 pt-12 lg:pt-[72px]">
      <header className="flex flex-col gap-4">
        <h1 className="text-h1">UI Kit</h1>
        <p className="max-w-[640px] text-body text-ink-muted">
          這個網站用到的設計 token 與元件。token 定義在 app/globals.css 的
          @theme，元件放在 components/ui/。
        </p>
      </header>

      <Block title="Color">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map((color) => (
            <li key={color.name} className="flex flex-col gap-2">
              <div className={`h-20 rounded-field border border-ink-10 ${color.className}`} />
              <p className="text-h6">{color.name}</p>
              <p className="text-caption text-ink-muted">{color.value}</p>
            </li>
          ))}
        </ul>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: BLOB_VARIANTS }, (_, i) => (
            <li
              key={i}
              className="relative h-28 overflow-hidden rounded-card border-2 border-ink bg-paper"
            >
              <GradientBlob variant={i} />
              <span className="absolute bottom-3 left-4 text-h6">blob-{i + 1}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block
        title="Typography"
        note="英數用 Bricolage Grotesque，中文用 Noto Sans TC。規格依序是 字級 / 行高 / 字重 / 字距。"
      >
        <ul className="flex flex-col gap-6">
          {type.map((item) => (
            <li key={item.name} className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-8">
              <p className="w-56 shrink-0 text-caption text-ink-muted">
                {item.name}・{item.spec}
              </p>
              <p className={item.className}>網站的工具人 Gui Blog 2026</p>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Icon">
        <ul className="flex flex-wrap gap-6">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex w-24 flex-col items-center gap-2">
              <Icon name={name} className="size-8" />
              <span className="text-caption text-ink-muted">{name}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="TitleButton" note="區塊標題。手機橫排，桌機（≥1024px）轉成直排；給 href 就會變成可點的連結。">
        <div className="flex flex-wrap items-start gap-8">
          <TitleButton title="Works" />
          <TitleButton title="Blog" href="/blog/" />
          <TitleButton title="回首頁" href="/" vertical={false} />
        </div>
      </Block>

      <Block title="Tag" note="標籤與分類。滑過會填黑。">
        <div className="flex flex-wrap gap-3">
          <Tag href="/tags/">#JavaScript</Tag>
          <Tag href="/categories/" count={12}>
            Vue
          </Tag>
        </div>
      </Block>

      <Block title="List" note="ExperienceItem 是經歷列（箭頭、標題、副標、日期）；SkillItem 是技能列（圖示加一行字）。">
        <div className="grid gap-12 lg:grid-cols-2">
          <ul>
            <ExperienceItem title="Software Engineer" date="Taipei, Taiwan" />
            <ExperienceItem title="前端工程師" sub="版塊設計 Block Studio" date="2022.2 - 2023.8" />
            <ExperienceItem title="有連結的列" sub="滑過會變淡" date="2026" href="https://guiblogs.com" />
          </ul>
          <ListGroup title="前端技能">
            <SkillItem icon="star">star 圖示的技能列</SkillItem>
            <SkillItem icon="build">build 圖示的技能列</SkillItem>
            <SkillItem icon="target">target 圖示的技能列</SkillItem>
          </ListGroup>
        </div>
      </Block>

      <Block title="BlogCard / BlogCardList" note="桌機兩欄，右欄往下錯開 60px；手機單欄。">
        <BlogCardList list={sampleCards} />
      </Block>

      <Block title="ToolCard / ToolCardList" note="滑過時下半部變黑並顯示 Try!。">
        <ToolCardList list={sampleTools} />
      </Block>

      <Block title="WorkList" note="可拖曳的橫向列表，下方是 6px 的進度捲軸。">
        <WorkList list={works} />
      </Block>

      <Block title="WorkCard / WorkCardList" note="Works 列表頁用的卡片，版型同 BlogCardList：桌機兩欄交錯，手機單欄。">
        <WorkCardList list={works.slice(0, 4)} />
      </Block>

      <Block title="InputField" note="標籤加輸入框，設計稿的 Input_Field。目前用在搜尋頁。">
        <InputField id="ui-kit-input" label="搜尋" placeholder="輸入關鍵字" className="max-w-[416px]" />
      </Block>

      <Block title="Pagination">
        <Pagination current={1} total={10} basePath="/blog" />
        <Pagination current={5} total={10} basePath="/blog" />
      </Block>

      <Block title="ScrollRing" note="捲動頁面時會跟著轉：往下順時針，往上逆時針。">
        <ScrollRing className="size-[160px]" />
      </Block>

      <Block title="SiteTitle" note="網站標題。滑過或鍵盤聚焦時，站名往上捲出、副標從下方捲入；只動 transform，不影響版面。">
        <div>
          <SiteTitle />
        </div>
      </Block>

      <Block title="link-fill" note="Header 與 Footer 連結共用的 hover：黑底從左邊長出來，字變白。">
        <p>
          <a href="#" className="link-fill px-0.5 text-h5">
            滑過這個連結
          </a>
        </p>
      </Block>
    </Container>
  );
}
