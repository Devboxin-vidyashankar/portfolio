/** Everything the site renders is described by these types and filled in from `src/data`. */

export type AvailabilityStatus = "neutral" | "open" | "limited" | "closed";

export interface SiteConfig {
  name: string;
  firstName: string;
  lastName: string;
  roles: string[];
  location: string;
  eyebrow: string;
  headline: string;
  intro: string;
  /** neutral makes no claim about availability. */
  availability: { status: AvailabilityStatus; label: string };
  portrait: { src: string; srcSmall: string; alt: string; width: number; height: number };
  /** Set `available` to true once the PDF exists at `path`. */
  resume: { path: string; available: boolean };
  /** null means "not supplied yet": the link is never rendered as a dead link. */
  email: string | null;
  social: { github: string | null; linkedin: string | null };
  /** Shows dashed "to be added" notes where data is missing. Turn off before launch. */
  showPlaceholders: boolean;
}

/** applied: used in project work. exploring: knowledge and study, not claimed as production experience. */
export type SkillTier = "applied" | "exploring";

export interface Skill {
  id: string;
  name: string;
  tier: SkillTier;
  description: string;
  /** Project slugs where it is used. */
  projects?: string[];
}

export interface SkillCategory {
  id: string;
  name: string;
  short: string;
  summary: string;
  skills: Skill[];
}

export type ProjectGroup = "ai" | "business" | "commerce" | "content" | "mobile";

export interface SystemLayer {
  name: string;
  nodes: string[];
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  groups: ProjectGroup[];
  summary: string;
  overview: string;
  stack: string[];
  role: string;
  features: string[];
  /** Leave empty to show a placeholder. */
  challenges: { problem: string; solution: string }[];
  architecture: SystemLayer[];
  /** Real screenshot path. When null, only the 3D model is shown. */
  thumbnail: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
}

export interface ExperienceEntry {
  id: string;
  /** null fields render as placeholders. */
  company: string | null;
  designation: string | null;
  period: string | null;
  location: string | null;
  summary: string;
  responsibilities: string[];
  leadership: string[];
  architectureDecisions: string[];
  deployment: string[];
  projects: string[];
}

export interface EducationEntry {
  id: string;
  degree: string | null;
  course: string | null;
  institution: string | null;
  period: string | null;
  achievements: string[];
}

export interface ArchitectureNode {
  id: string;
  name: string;
  purpose: string;
  how: string;
  where: string;
  projects: string[];
  tier: SkillTier;
}

export interface ArchitectureLayer {
  id: string;
  name: string;
  summary: string;
  nodes: ArchitectureNode[];
}

export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  url: string;
  updatedAt?: string | null;
}

export interface GithubPayload {
  repos: Repo[];
  contributions: { total: number; weeks: number[][] } | null;
}
