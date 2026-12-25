import profileJson from "@/content/data/profile.json";
import worksJson from "@/content/data/works.json";
import teachingJson from "@/content/data/teaching.json";
import skillsJson from "@/content/data/skills.json";
import experienceJson from "@/content/data/experience.json";
import otherExperienceJson from "@/content/data/other-experience.json";
import toolsJson from "@/content/data/tools.json";
import type { WorkGroup } from "@/components/ui/work-list";

export type ProfileLink = {
  label: string;
  url: string;
};

export type Profile = {
  name: string;
  tagline: string;
  bio: string[];
  location: string;
  avatar: string;
  links: ProfileLink[];
};

export type Work = {
  title: string;
  image: string;
  video?: string;
  role: string;
  url: string;
  featured: boolean;
};

export function getProfile(): Profile {
  return profileJson as Profile;
}

export function getWorks(): Work[] {
  return worksJson as Work[];
}

export function getFeaturedWorks(): Work[] {
  return getWorks().filter((w) => w.featured);
}

/** Works as the UI shows them: 專案 (featured) first, then 其他. */
export function getWorkGroups(): WorkGroup[] {
  const works = getWorks();
  const toItems = (list: Work[]) =>
    list.map((work) => ({
      name: work.title,
      role: work.role,
      image: work.image,
      video: work.video,
      url: work.url || undefined,
    }));
  return [
    { label: "專案", items: toItems(works.filter((w) => w.featured)) },
    { label: "其他", items: toItems(works.filter((w) => !w.featured)) },
  ].filter((group) => group.items.length > 0);
}

export type TeachingItem = {
  type: "課程" | "講座" | "工作坊";
  title: string;
  role: string;
  format: string;
  period: string;
  status: string;
  note?: string;
  url: string;
};

export function getTeaching(): TeachingItem[] {
  return teachingJson as TeachingItem[];
}

export type SkillGroup = {
  title: string;
  icon: "star" | "build" | "target";
  list: string[];
};

export function getSkills(): SkillGroup[] {
  return skillsJson as SkillGroup[];
}

export type Tool = {
  title: string;
  desc: string;
  url: string;
};

export function getTools(): Tool[] {
  return toolsJson as Tool[];
}

export type Experience = {
  company: string;
  title: string;
  period: string;
};

/** Work and school history shown under the name on the home page. */
export function getExperience(): Experience[] {
  return experienceJson as Experience[];
}

/** Talks, community and volunteer roles; same shape as the work history. */
export function getOtherExperience(): Experience[] {
  return otherExperienceJson as Experience[];
}
