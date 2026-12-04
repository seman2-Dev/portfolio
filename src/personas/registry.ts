import ids from "./ids.json";
import type { PersonaConfig, PersonaId } from "./types";
import { developer } from "./developer/config";
import { security } from "./security/config";
import { opensource } from "./opensource/config";

/**
 * The ONLY place a persona is registered.
 * Adding a fourth persona: add its id to ids.json, create its config + view,
 * and add one line here and one in views.tsx.
 */
export const personas: Record<PersonaId, PersonaConfig> = { developer, security, opensource };

export const personaIds = ids.ids as readonly PersonaId[];
export const personaList: readonly PersonaConfig[] = personaIds.map((id) => personas[id]);
export const defaultPersona: PersonaId = ids.default as PersonaId;
export const PERSONA_COOKIE = ids.cookie;

export function isPersonaId(v: unknown): v is PersonaId {
  return typeof v === "string" && (personaIds as readonly string[]).includes(v);
}
