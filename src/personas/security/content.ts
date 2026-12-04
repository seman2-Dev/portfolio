import { skills } from "@/data/skills";
import { projects } from "@/data/projects";
import { journey } from "@/data/journey";
import { labEntries, learningTracks } from "@/data/lab";
import type { LabEntry, LearningStatus, Project, Skill } from "@/types";

/** Everything below is derived from src/data/*. Nothing here adds a claim that the data does not make. */

export const statusLabel: Record<LearningStatus, string> = { learning: "Learning", practicing: "Practising", planned: "Planned" };

const byName = new Map(skills.map((s) => [s.name, s]));
const pick = (names: string[]): Skill[] => names.map((n) => byName.get(n)).filter((s): s is Skill => !!s);

export const skillDomains = [
  { id: "appsec", title: "Application security", blurb: "How web apps fail, and how to build them so they don't.", items: pick(["OWASP Top 10", "Web Application Security", "Secure Coding", "AuthN & AuthZ", "Authentication", "REST APIs"]) },
  { id: "systems", title: "Systems & network", blurb: "The ground the application runs on.", items: pick(["Linux", "Ubuntu", "Linux Security", "Networking Fundamentals"]) },
  { id: "method", title: "Methodology", blurb: "Authorised, lab-only testing and reading advisories.", items: pick(["Ethical Hacking", "Security Research"]) },
  { id: "build", title: "Build foundations", blurb: "The engineering skills security work rests on.", items: pick(["JavaScript", "TypeScript", "Node.js", "Express.js", "Databases", "Git"]) },
].filter((d) => d.items.length);

export const skillTotals = {
  listed: skillDomains.reduce((n, d) => n + d.items.length, 0),
  learning: skillDomains.flatMap((d) => d.items).filter((s) => s.status === "learning").length,
  practicing: skillDomains.flatMap((d) => d.items).filter((s) => s.status === "practicing").length,
  planned: skillDomains.flatMap((d) => d.items).filter((s) => s.status === "planned").length,
};

/** Which listed skills each learning track draws on. The track status is derived from them, never set by hand. */
const trackSkills: Record<string, string[]> = {
  "Web Application Security": ["Web Application Security", "Secure Coding"],
  "OWASP Top 10": ["OWASP Top 10"],
  "Secure Authentication": ["Authentication", "AuthN & AuthZ"],
  "API Security": ["REST APIs", "Express.js"],
  "Linux Security": ["Linux", "Linux Security"],
  "Network Fundamentals": ["Networking Fundamentals"],
  "Ethical Hacking": ["Ethical Hacking"],
  "Security Research": ["Security Research"],
};
export const tracks = learningTracks.map((t) => {
  const related = pick(trackSkills[t.title] ?? []);
  const status: LearningStatus | undefined = related.some((s) => s.status === "practicing") ? "practicing" : related.some((s) => s.status === "learning") ? "learning" : related.some((s) => s.status === "planned") ? "planned" : undefined;
  return { ...t, related, status };
});

export const labs: LabEntry[] = labEntries.filter((l) => l.kind === "Lab" || l.kind === "Demo" || l.kind === "Experiment");
export const notes: LabEntry[] = labEntries.filter((l) => l.kind === "Note" || l.kind === "Research");
export const publishedWriteups = labEntries.filter((l) => l.status === "published" && l.href);

const projectOrder = ["defense-center", "secure-contact", "interactive-terminal", "cyber-environment", "nexora-portfolio"];
export const secProjects: Project[] = projectOrder.map((s) => projects.find((p) => p.slug === s)).filter((p): p is Project => !!p);

export const mission = journey;
export const missionCounts = {
  completed: journey.filter((j) => j.status === "completed").length,
  learning: journey.filter((j) => j.status === "learning").length,
  planned: journey.filter((j) => j.status === "planned").length,
};
/** Steps that point at security directly; they get a highlighted marker. */
export const securityStep = (title: string) => /security|cyber/i.test(title);
