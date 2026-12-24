import type { Metadata } from "next";
import Link from "next/link";
import { RevealBlock } from "@/components/home/reveal-block";
import { WorksSection } from "@/components/home/works-section";
import { BlogCardList, postToCard } from "@/components/ui/blog-card";
import { ExperienceItem, ListGroup, SkillItem } from "@/components/ui/list";
import { ScrollRing } from "@/components/ui/scroll-ring";
import { Container, Section } from "@/components/ui/section";
import { ToolCardList } from "@/components/ui/tool-card";
import type { WorkGroup, WorkItem } from "@/components/ui/work-list";
import {
  getProfile,
  getSkills,
  getTeaching,
  getTools,
  getWorks,
  type Work,
} from "@/lib/data";
import { getPublishedPosts } from "@/lib/posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const toWorkItem = (work: Work): WorkItem => ({
  name: work.title,
  role: work.role,
  image: work.image,
  video: work.video,
  url: work.url || undefined,
});

export default function HomePage() {
  const profile = getProfile();
  const teaching = getTeaching();
  const skills = getSkills();
  const tools = getTools();
  const works = getWorks();
  const posts = getPublishedPosts().slice(0, 4);

  const workGroups: WorkGroup[] = [
    { label: "專案", items: works.filter((w) => w.featured).map(toWorkItem) },
    { label: "小作品", items: works.filter((w) => !w.featured).map(toWorkItem) },
  ].filter((group) => group.items.length > 0);

  return (
    <>
      {/* Intro: the portrait stays put on desktop while the lists scroll by */}
      <Container className="flex flex-col items-center gap-12 pb-20 pt-12 lg:flex-row lg:items-start lg:justify-center lg:gap-[134px] lg:pb-[144px] lg:pt-[133px]">
        <div className="enter-up relative shrink-0 lg:sticky lg:top-[225px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.avatar}
            alt={profile.name}
            width={416}
            height={448}
            className="h-[282px] w-[263px] rounded-[40%_60%_56%_44%/46%_50%_50%_54%] object-cover lg:h-[448px] lg:w-[416px]"
          />
          <div className="absolute -bottom-[60px] -left-10 hidden lg:block">
            <ScrollRing className="size-[160px]" />
          </div>
        </div>

        <div className="flex w-full flex-col gap-20 lg:w-[636px] lg:shrink lg:gap-[160px]">
          <div className="flex flex-col gap-5">
            <div className="enter-up flex flex-col items-center gap-8 [--enter-delay:120ms] lg:items-start">
              <h1 className="text-h2 lg:text-h1">{profile.name}</h1>
              <ScrollRing className="size-[108px] lg:hidden" />
            </div>
            <div className="enter-up flex flex-col gap-3 text-body text-ink-muted [--enter-delay:220ms]">
              {profile.bio.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <ul className="enter-up [--enter-delay:320ms]">
              <ExperienceItem title={profile.tagline} date={profile.location} />
              {teaching.map((item) => (
                <ExperienceItem
                  key={item.title}
                  title={`${item.type}・${item.role}`}
                  sub={item.title}
                  date={item.period}
                  href={item.url}
                />
              ))}
            </ul>
          </div>

          {skills.map((group) => (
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

          <Section id="blog" title="Blog" titleHref="/blog/">
            <BlogCardList list={posts.map(postToCard)} />
            <p className="mt-10 text-right lg:mt-16">
              <Link href="/blog/" className="link-fill px-0.5 text-h5">
                所有文章 →
              </Link>
            </p>
          </Section>

          {tools.length > 0 && (
            <Section id="tools" title="Tools">
              <ToolCardList list={tools} />
            </Section>
          )}
        </Container>
      </RevealBlock>
    </>
  );
}
