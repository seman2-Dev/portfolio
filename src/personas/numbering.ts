import type { PersonaConfig } from "./types";

/**
 * Section number shown in a heading ("01", "02"...), derived from the persona's `nav` order.
 * "home" is not numbered. Reordering `nav` in a persona's config renumbers its sections.
 */
export function sectionNumber(cfg: Pick<PersonaConfig, "nav">, id: string): string {
  const ids = cfg.nav.map((n) => n.id).filter((x) => x !== "home");
  const i = ids.indexOf(id);
  return i < 0 ? "" : String(i + 1).padStart(2, "0");
}
