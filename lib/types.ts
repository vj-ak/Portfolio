export type NavChapter = {
  num: string;
  id: string;
  label: string;
};

export type Metric = { value: string; label: string };

export type ArchitectureNode = {
  label: string;
  sub?: string;
  kind?: 'client' | 'service' | 'ai' | 'data';
};

export type ArchitectureDiagram = {
  pipeline: ArchitectureNode[];
  stores?: { label: string; sub?: string }[];
};

export type WorkItem = {
  slug: string;
  title: string;
  year: string;
  role: string;
  category: string;
  summary: string;
  tech: string[];
  featured: boolean;
  image: string;
  imageAlt: string;
  links?: { github?: string; live?: string };
  problem?: string;
  challenge?: string;
  approach?: string[];
  architecture?: {
    summary: string;
    diagram?: ArchitectureDiagram;
  };
  impact?: Metric[];
  timeline?: { phase: string; detail: string }[];
  lessons?: string[];
  screens?: { src: string; alt: string; caption: string }[];
};

export type ExperienceItem = {
  company: string;
  role: string;
  period: string;
  location: string;
  type: string;
  current?: boolean;
  outcomes: string[];
};

export type CapabilityGroup = {
  title: string;
  blurb: string;
  items: string[];
};

export type Credential = { title: string; issuer: string; badge?: string };
export type Award = { title: string; org: string; year: string; detail: string };

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  isoDate: string;
  tags: string[];
  image: string;
  content: string;
  pinned: boolean;
  updatedDate?: string;
  updatedIso?: string;
};
