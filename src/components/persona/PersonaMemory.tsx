"use client";
import { useEffect } from "react";
import { setPersonaCookie } from "@/lib/persona-cookie";
import type { PersonaId } from "@/personas/types";

/** Records the persona being viewed (including direct URL visits and back/forward). */
export function PersonaMemory({ id }: { id: PersonaId }) {
  useEffect(() => {
    setPersonaCookie(id);
    // Marks that this page has hydrated and recorded itself (also used by the e2e suite).
    document.documentElement.dataset.personaMemory = id;
  }, [id]);
  return null;
}
