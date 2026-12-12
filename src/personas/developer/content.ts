import { profile } from "@/data/profile";
import { skills } from "@/data/skills";
import { projects } from "@/data/projects";
import { journey } from "@/data/journey";
import type { JourneyStep, Project, Skill } from "@/types";

/**
 * Developer-persona content. Shared facts (name, skills, projects, journey) are *selected* from
 * src/data so there is one source of truth; copy that only makes sense for this persona lives here.
 * Nothing in this file claims experience, employment, credentials or activity.
 */

export const devHero = {
  role: "Full-Stack Developer",
  intro:
    "I build full-stack web applications — typed interfaces, APIs and the data behind them — and I'm learning to make them secure by default.",
  tagline: "Interface → API → Data.",
} as const;

/** Verbatim excerpts (lines omitted, none edited) from this repository, shown in the hero editor. */
export const heroFiles = [
  {
    path: "src/personas/registry.ts",
    name: "registry.ts",
    code: `export const personas: Record<PersonaId, PersonaConfig> = { developer, security, opensource };

export const personaIds = ids.ids as readonly PersonaId[];
export const defaultPersona: PersonaId = ids.default as PersonaId;

export function isPersonaId(v: unknown): v is PersonaId {
  return typeof v === "string" && (personaIds as readonly string[]).includes(v);
}`,
  },
  {
    path: "src/lib/persona-cookie.ts",
    name: "persona-cookie.ts",
    code: `export function setPersonaCookie(id: PersonaId) {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = \`\${PERSONA_COOKIE}=\${id}; Path=/; Max-Age=31536000; SameSite=Lax\${secure}\`;
  } catch {
    /* cookies blocked: persistence is a convenience, never a requirement */
  }
}`,
  },
  {
    path: "src/data/profile.ts",
    name: "profile.ts",
    code: `export const profile: Profile = {
  siteName: "NEXORA",
  name: "Your Name", // ← replace with your real name
  status: "Learning & building",
  focus: "Full-Stack · Security",
  email: "", // e.g. "name@domain.com" — shows the email channel + mailto link`,
  },
] as const;

/** Commands that exist in this repository's package.json. Output is intentionally not shown. */
export const heroCommands = ["npm run typecheck", "npm run lint", "npm run build", "npm run test:e2e"] as const;

/** Stack chips for the hero: technologies already listed in src/data/skills.ts. */
const chipNames = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "Git"] as const;
export const heroChips = chipNames.map((n) => skills.find((s) => s.name === n)).filter((s): s is Skill => !!s);

/** Skill layers shown in this persona (security skills live in the Security persona). */
export const devSkillLayers = ["Frontend", "Backend", "Tools"] as const;
export const devSkills: Skill[] = skills.filter((s) => (devSkillLayers as readonly string[]).includes(s.category));

/** Project order for this persona; the entries themselves come from src/data/projects.ts. */
const projectOrder = ["native-nature", "egg-sell", "hostel-management", "fixmate", "studiospace", "gitfolio-md"];
export const devProjects: Project[] = projects
  .filter((p) => !p.showIn || p.showIn.includes("developer"))
  .sort((a, b) => projectOrder.indexOf(a.slug) - projectOrder.indexOf(b.slug));

/** Branch ("lane") each journey step belongs to in the git-graph view. */
export type Lane = "main" | "frontend" | "backend" | "security";
export const lanes: Record<Lane, { label: string; color: string }> = {
  main: { label: "main", color: "var(--color-accent)" },
  frontend: { label: "frontend", color: "var(--color-cyan)" },
  backend: { label: "backend / systems", color: "var(--color-violet)" },
  security: { label: "security", color: "var(--color-warn)" },
};
export const laneOrder: Lane[] = ["main", "frontend", "backend", "security"];
const laneByTitle: Record<string, Lane> = {
  "Computer Science & Technology Education": "main",
  "HTML and CSS": "frontend",
  "JavaScript and TypeScript": "frontend",
  "React and Next.js": "frontend",
  "Full-Stack Development": "main",
  "Backend Engineering": "backend",
  "Linux and System Administration": "backend",
  "Web Application Security": "security",
  "Cybersecurity Specialization": "security",
};
export interface GraphStep extends JourneyStep { lane: Lane }
export const devJourney: GraphStep[] = journey.map((j) => ({ ...j, lane: laneByTitle[j.title] ?? "main" }));

/** Public GitHub profile URL, only if the owner configured one. */
export const githubUrl = profile.socials.find((s) => s.icon === "github" && s.href)?.href;
