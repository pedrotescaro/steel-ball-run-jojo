export type Role = 'protagonist' | 'antagonist' | 'racer' | 'supporting' | 'minor';

export type LifeStatus = 'alive' | 'deceased' | 'retired' | 'unknown';

export interface Source {
  label: string;
  url?: string;
}

export interface Character {
  id: string;
  name: string;
  /** Birth / full name, only when stated in the manga */
  fullName?: string;
  /** What the name references, e.g. “Hot Pants”, de James Brown or A banda Led Zeppelin. */
  namesake?: string;
  aliases: string[];
  image?: string;
  /** Primary category shown on the card */
  category: Role;
  /** All tags used by filters */
  roles: Role[];
  /** Stand ids (see stands.ts) */
  stands: string[];
  spin: boolean;
  abilities: string[];
  /** One-line hook */
  tagline: string;
  /** Spoiler-free biography paragraphs */
  bio: string[];
  /** Spoiler-protected: key events and fate */
  spoilers: string[];
  status: LifeStatus;
  nationality?: string;
  age?: string;
  affiliation: string[];
  horse?: string;
  saddle?: { number: string; note?: string };
  /** How the character relates to the Steel Ball Run race */
  race: string;
  debut: { label: string; chapter: number };
  trivia: string[];
  related: string[];
  sources: Source[];
}

export interface Stand {
  id: string;
  name: string;
  /** Localized / alternative names */
  altNames: string[];
  users: string[];
  image?: string;
  types: string[];
  description: string;
  abilities: string[];
  /** Spoiler-protected details */
  spoiler?: string;
  speed?: string;
  range?: string;
  debut: string;
  namesake?: string;
  sources: Source[];
  /** Successive forms of an evolving Stand (e.g. Tusk ACT1–ACT4), in order. */
  forms?: StandForm[];
}

export interface StandForm {
  name: string;
  image?: string;
  debut: string;
  ability: string;
  /** Hidden until the visitor reveals spoilers. */
  spoiler?: boolean;
}

export interface Stage {
  n: number;
  label: string;
  title: string;
  from: string;
  to: string;
  start: string;
  distance: string;
  chapters: string;
  participants?: number;
  winner: string;
  winnerId?: string;
  podium: string[];
  leader: string;
  coords: [number, number]; // lon, lat of the goal
}

export interface TimelineEvent {
  date: string;
  title: string;
  text: string;
  spoiler: boolean;
  chapter?: string;
  characters?: string[];
  image: {
    path: string;
    alt: string;
    source: string;
    origin: string;
    credit: string;
  };
}
