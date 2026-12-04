import type { ComponentType, ReactNode } from "react";
import type { PersonaId } from "./types";
import { DeveloperView } from "./developer/View";
import { SecurityView } from "./security/View";
import { OpenSourceView } from "./opensource/View";

/** Maps a persona to the page it renders. Server components only. */
export const personaViews: Record<PersonaId, ComponentType | (() => Promise<ReactNode>)> = {
  developer: DeveloperView,
  security: SecurityView,
  opensource: OpenSourceView,
};
