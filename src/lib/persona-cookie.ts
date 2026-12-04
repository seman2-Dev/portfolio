import { PERSONA_COOKIE } from "@/personas/registry";
import type { PersonaId } from "@/personas/types";

/**
 * Remembers the last persona in a first-party cookie so "/" can redirect to it.
 * Holds only the persona id. No personal data, no tracking.
 */
export function setPersonaCookie(id: PersonaId) {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${PERSONA_COOKIE}=${id}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  } catch {
    /* cookies blocked: persistence is a convenience, never a requirement */
  }
}
