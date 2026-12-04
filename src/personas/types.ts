import type ids from "./ids.json";

/** Union of every registered persona id (derived from ids.json, the single source of truth). */
export type PersonaId = (typeof ids.ids)[number];

export interface PersonaNavItem {
  /** DOM id of the section this link scrolls to. */
  id: string;
  label: string;
}

/**
 * Serializable description of a persona. Contains no components, so it can be
 * passed freely to client components. The rendered page lives in views.tsx.
 */
export interface PersonaConfig {
  id: PersonaId;
  /** Label shown in the persona switcher. */
  label: string;
  /** One-line descriptor used in titles and the switcher tooltip. */
  descriptor: string;
  /** schema.org jobTitle for this persona. Falls back to profile.roleLine when unset. */
  jobTitle?: string;
  href: `/${PersonaId}`;
  nav: readonly PersonaNavItem[];
  metadata: { title: string; description: string };
  /** Browser UI colour. Keep in sync with the persona background token in globals.css. */
  themeColor: string;
  /** Background colour used by the persona transition overlay. */
  transitionBg: string;
  /** Accent colour used by the persona transition overlay (scan line, particles). */
  transitionAccent: string;
}
