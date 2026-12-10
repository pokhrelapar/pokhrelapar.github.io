export interface Link {
  label: string;
  href: string;
}

export interface Profile {
  name: string;
  roles: string[];
  tagline: string;
  affiliation: string;
  advisor: string;
  email: string;
  cv: string;
  links: Link[];
}

export interface ResearchArea {
  id: string;
  title: string;
  blurb: string;
  tags: string[];
}

export interface Publication {
  title: string;
  authors: string[];
  venue?: string;
  year: string;
  status: 'published' | 'preprint' | 'accepted' | 'revision';
  links: Link[];
  highlight?: string;
}

export interface Robot {
  codename: string;
  platform: string;
  maker: string;
  kind: 'Humanoid' | 'Manipulator' | 'Mobile' | 'Companion' | 'Dual-arm' | 'Event camera';
}

export interface Role {
  org: string;
  title: string;
  start: string;
  end: string;
  kind: 'swe' | 'research' | 'teaching';
  location?: string;
  /** Shown by default in the 'All' view; the rest sit behind 'Show more'. */
  featured?: boolean;
  summary?: string;
  /** Add bullet points here and they render automatically. */
  highlights?: string[];
  stack?: string[];
}

export type ProjectCategory = 'Research' | 'Hackathon' | 'Academic' | 'Robotics' | 'Tool';

export interface Project {
  title: string;
  category: ProjectCategory;
  blurb: string;
  badge?: string;
  tags: string[];
  href?: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Award {
  title: string;
  org: string;
  date: string;
  note?: string;
}

export interface Course {
  name: string;
  where: string;
  note: string;
}
