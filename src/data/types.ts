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

export type RobotKind =
  | 'Humanoid'
  | 'Manipulator'
  | 'Mobile'
  | 'Companion'
  | 'Dual-arm'
  | 'Event camera'
  | 'Depth camera';

export interface Move {
  name: string;
  /** Number of energy orbs shown on the card. */
  cost: number;
  dmg: number;
  text: string;
}

export interface RobotCard {
  /** Accent colour, as an HSL hue. */
  hue: number;
  hp: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'holo';
  flavor: string;
  moves: Move[];
  weakness: string;
  resistance: string;
  retreat: number;
}

export interface Robot {
  /** Used for photo lookup: public/assets/fleet/<slug>.jpg|png|webp */
  slug: string;
  codename: string;
  platform: string;
  maker: string;
  kind: RobotKind;
  blurb: string;
  specs: string[];
  card: RobotCard;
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

export interface NewsItem {
  /** e.g. 'Nov 2026' */
  date: string;
  /** Plain text; [label](url) becomes a link. */
  text: string;
}

export interface Course {
  name: string;
  where: string;
  note: string;
}
