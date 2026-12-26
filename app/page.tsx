import type { Metadata } from "next";
import Link from "next/link";
import { RevealBlock } from "@/components/home/reveal-block";
import { WorksSection } from "@/components/home/works-section";
import { BlogCardList, postToCard } from "@/components/ui/blog-card";
import { ExperienceItem, ListGroup, SkillItem } from "@/components/ui/list";
import { CursorLabel } from "@/components/ui/cursor-label";
import { ScrollRing } from "@/components/ui/scroll-ring";
import { Container, Section } from "@/components/ui/section";
import { ToolCardList } from "@/components/ui/tool-card";
import {
  getExperience,
  getOtherExperience,
  getProfile,
  getSkills,
  getTools,
  getWorkGroups,
} from "@/lib/data";
import { getPublishedPosts } from "@/lib/posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// The 前端／後端／其他技能 lists are hidden for now. The data
// (content/data/skills.json) and the markup stay; flip this to bring them back.
const SHOW_SKILLS = false;

export default function HomePage() {
  const profile = getProfile();
  const experience = getExperience();
  const otherExperience = getOtherExperience();
  const skills = getSkills();
  const tools = getTools();
  const workGroups = getWorkGroups();
  const posts = getPublishedPosts().slice(0, 4);

  return (
    <>
      {/* Intro: the portrait stays put on desktop while the lists scroll by */}
      <Container className="flex flex-col items-center gap-12 pb-20 pt-12 lg:flex-row lg:items-start lg:justify-center lg:gap-[134px] lg:pb-[144px] lg:pt-[133px]">
        <div className="enter-up relative shrink-0 lg:sticky lg:top-[225px]">
          {/* The portrait leads to the About page; over it the pointer
              becomes an "About" label. */}
          <CursorLabel label="About">
            <Link href="/about/" draggable={false} className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.avatar}
                alt={`關於${profile.name}`}
                width={416}
                height={448}
                data-curtain-follow
                // No ghost image following the mouse when it is pressed and moved.
                draggable={false}
                className="h-[282px] w-[263px] rounded-[40%_60%_56%_44%/46%_50%_50%_54%] object-cover lg:h-[448px] lg:w-[416px]"
              />
            </Link>
          </CursorLabel>
          <div className="absolute -bottom-[60px] -left-10 hidden lg:block">
            <ScrollRing curtainTarget className="size-[160px]" />
          </div>
        </div>

        <div className="flex w-full flex-col gap-20 lg:w-[636px] lg:shrink lg:gap-[160px]">
          <div className="flex flex-col gap-5">
            <div className="enter-up flex flex-col items-center gap-8 [--enter-delay:120ms] lg:items-start">
              <h1 className="text-h2 lg:text-h1">{profile.name} 桂</h1>
              {/* Mobile: the ring is a way down to the experience list. */}
              <ScrollRing
                curtainTarget
                to="experience"
                label="前往經歷"
                className="size-[108px] lg:hidden"
              />
            </div>
            {/* The self-introduction is not shown in this layout, but it stays
                in the page for search engines, AI crawlers and screen
                readers, which had it before the redesign. */}
            <div className="sr-only">
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <ul id="experience" className="enter-each [--enter-base:220ms]">
              {experience.map((item) => (
                <ExperienceItem
                  key={`${item.company}-${item.period}`}
                  title={item.company}
                  sub={item.title}
                  date={item.period}
                />
              ))}
            </ul>
          </div>

          <ListGroup title="其他經歷">
            {otherExperience.map((item) => (
              <ExperienceItem
                key={`${item.company}-${item.period}`}
                title={item.company}
                sub={item.title}
                date={item.period}
              />
            ))}
          </ListGroup>

          {SHOW_SKILLS &&
            skills.map((group) => (
              <ListGroup key={group.title} title={group.title}>
                {group.list.map((text) => (
                  <SkillItem key={text} icon={group.icon}>
                    {text}
                  </SkillItem>
                ))}
              </ListGroup>
            ))}
        </div>
      </Container>

      <RevealBlock>
        <Container className="flex flex-col gap-20 pb-10 pt-20 lg:gap-[160px] lg:pb-[100px] lg:pt-[120px]">
          <WorksSection groups={workGroups} />

          {/* The cards and the link each come in as they scroll into view,
              so the content column doesn't fade up as a whole on top. */}
          <Section id="blog" title="Blog" titleHref="/blog/" enterContent={false}>
            <BlogCardList list={posts.map(postToCard)} cursorLabel="Read" />
            <p data-enter-on-view className="enter-up mt-10 text-right lg:mt-16">
              <Link href="/blog/" className="link-fill px-0.5 text-h5">
                所有文章 →
              </Link>
            </p>
          </Section>

          {tools.length > 0 && (
            <Section id="tools" title="Tools" enterContent={false}>
              <ToolCardList list={tools} />
            </Section>
          )}
        </Container>
      </RevealBlock>
    </>
  );
}
