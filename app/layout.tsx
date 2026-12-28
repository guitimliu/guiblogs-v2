import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  Noto_Sans_TC,
} from "next/font/google";
import "./globals.css";
import { BackgroundBlobs } from "@/components/background-blobs";
import { EnterOnView } from "@/components/enter-on-view";
import { Footer } from "@/components/footer";
import { GoogleAnalytics } from "@/components/google-analytics";
import { Header, type NavLink } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { PageBackground } from "@/components/page-background";
import { PageCurtain } from "@/components/page-curtain";
import { getProfile } from "@/lib/data";
import {
  jsonLdGraph,
  organizationSchema,
  personSchema,
  websiteSchema,
} from "@/lib/schema";
import { OG_DEFAULT_IMAGE } from "@/lib/seo";
import { site } from "@/lib/site";

const gaId = process.env.NEXT_PUBLIC_GA_ID;

// The Noto Sans TC @font-face rules (300+ of them, ~300 KB) are moved out of
// the render-blocking CSS by scripts/defer-cjk-font-css.mjs after the build,
// which also swaps the placeholder below for the file's content hash. The
// boot script then inserts that stylesheet: script-inserted stylesheets don't
// block the first paint. In dev the rules are still in next/font's own CSS.
const CJK_CSS_PLACEHOLDER = "CJKHASH0";
const cjkCssHref = `/_next/static/chunks/noto-sans-tc.${CJK_CSS_PLACEHOLDER}.css`;
const deferCjkCss = process.env.NODE_ENV === "production";

// Runs before the first paint. data-js lets CSS hold back scroll-triggered
// enter animations; data-intro holds everything while the curtain is closed.
// Both clear themselves after 6s if the app bundle never takes over, so a
// script failure can't leave the page invisible.
//
// It also turns off the browser's scroll restoration and starts the page at
// the top, where the intro is designed to open. Links to an anchor (/#works)
// still land on it. page-curtain.tsx keeps the setting in step afterwards so
// that Back/Forward inside the site keep their place.
// Coming from another page of this site there is no intro: some in-site
// navigations end in a full page load (a new deployment, a link opened in a
// new tab), and the curtain would look like a loading screen between pages.
// data-skip-intro hides it. A reload keeps the referrer, so it is told apart
// by the navigation type and still plays the intro.
// It also marks a search page opened with a keyword (/search/?q=…): the
// results only exist in the browser, so the static page is short and the
// footer is on screen; data-search-query keeps the room for them from the
// first paint (globals.css), or the footer would jump away as they arrive.
// It also marks the Christmas season, 1 December to 3 January in Taiwan
// time (UTC+8, whatever the visitor's own clock zone): data-music-box turns
// the portrait on the home page into a music box (components/home/portrait.tsx).
// The date has to be read here, in the browser: a static page built in
// November would otherwise stay in November.
//
// Switched off for now: with MUSIC_BOX false the boot script never sets
// data-music-box, so the portrait stays a plain link to About and nothing
// of the music box shows. Set it to true to bring the season back.
const MUSIC_BOX = false;
const musicBoxScript = MUSIC_BOX
  ? `var d=new Date(Date.now()+288e5),m=d.getUTCMonth();if(m===11||(m===0&&d.getUTCDate()<=3))r.dataset.musicBox=""`
  : "";
const bootScript = `(function(){var r=document.documentElement;try{history.scrollRestoration="manual"}catch(e){}if(!location.hash)scrollTo(0,0);r.dataset.js="";var skip=false;try{skip=!!document.referrer&&new URL(document.referrer).origin===location.origin&&performance.getEntriesByType("navigation")[0].type!=="reload"}catch(e){}if(skip)r.dataset.skipIntro="";else if(!matchMedia("(prefers-reduced-motion: reduce)").matches)r.dataset.intro="";setTimeout(function(){delete r.dataset.intro;if(!window.__enterOnView)delete r.dataset.js},6000);if(location.pathname.indexOf("/search")===0&&(new URLSearchParams(location.search).get("q")||"").trim())r.dataset.searchQuery="";${musicBoxScript}${
  deferCjkCss
    ? `;var l=document.createElement("link");l.rel="stylesheet";l.href="${cjkCssHref}";l.setAttribute("data-cjk-font","");document.head.appendChild(l)`
    : ""
}})()`;

// Latin glyphs come from Bricolage Grotesque; anything it lacks (CJK) falls
// through to Noto Sans TC — the same pairing as the design file.
const latin = Bricolage_Grotesque({
  variable: "--font-latin",
  subsets: ["latin"],
  display: "swap",
});

const cjk = Noto_Sans_TC({
  variable: "--font-cjk",
  // No `weight`: it is a variable font, so one @font-face per slice covers
  // every weight. Listing 400/500/700 tripled the font CSS for the same files.
  subsets: ["latin"],
  display: "swap",
});

const code = IBM_Plex_Mono({
  variable: "--font-code",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.title} - ${site.subtitle}`,
    template: `%s | ${site.title}`,
  },
  description: site.description,
  alternates: {
    // No site-wide canonical here: metadata canonical is inherited by child
    // routes, so a "/" default would make every un-overridden page canonicalize
    // to the homepage. Each page sets its own canonical instead.
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: site.title }],
    },
  },
  openGraph: {
    type: "website",
    siteName: site.title,
    locale: "zh_TW",
    url: site.url,
    title: `${site.title} - ${site.subtitle}`,
    description: site.description,
    images: [{ url: OG_DEFAULT_IMAGE, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.title} - ${site.subtitle}`,
    description: site.description,
    images: [OG_DEFAULT_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const socialLinks: NavLink[] = getProfile().links.map((link) => ({
    label: link.label,
    href: link.url,
  }));

  return (
    <html
      lang="zh-TW"
      data-scroll-behavior="smooth"
      // bootScript adds data-js / data-intro to <html> before hydration.
      suppressHydrationWarning
      className={`${latin.variable} ${cjk.variable} ${code.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pt-[68px] lg:pt-[92px]">
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <JsonLd
          data={jsonLdGraph(
            websiteSchema(),
            organizationSchema(),
            personSchema(),
          )}
        />
        {/* Without JavaScript nothing would lift the curtain, so hide it. */}
        <noscript>
          <style>{".page-curtain{display:none}"}</style>
          {deferCjkCss && <link rel="stylesheet" href={cjkCssHref} />}
        </noscript>
        <PageCurtain />
        <EnterOnView />
        <BackgroundBlobs />
        <PageBackground />
        <Header socialLinks={socialLinks} />
        <main className="flex-1">{children}</main>
        <Footer socialLinks={socialLinks} />
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}
