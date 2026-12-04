import type { JourneyStep, Skill } from "@/types";

export interface NetNode { id: string; label: string; x: number; y: number; hub: boolean; category: string }
export interface NetEdge { a: string; b: string; kind: "hub" | "link" | "co" }
export const NET = { w: 1000, h: 560 } as const;
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Mycelium graph of technologies. Hubs = skill categories on an ellipse; each skill sits near its hub;
 * a "co" edge joins two skills that appear in the SAME learning step of the journey data (nothing else is implied).
 */
export function myceliumLayout(skills: readonly Skill[], journey: readonly JourneyStep[]) {
  const cats = [...new Set(skills.map((s) => s.category))];
  const nodes: NetNode[] = [], edges: NetEdge[] = [];
  const cx = NET.w / 2, cy = NET.h / 2;
  cats.forEach((cat, ci) => {
    const ha = (ci / cats.length) * Math.PI * 2 - Math.PI / 2, hx = cx + Math.cos(ha) * 290, hy = cy + Math.sin(ha) * 150;
    nodes.push({ id: `hub:${cat}`, label: cat, x: r1(hx), y: r1(hy), hub: true, category: cat });
    const mine = skills.filter((s) => s.category === cat);
    mine.forEach((s, i) => {
      const a = ha + ((i + 0.5) / mine.length - 0.5) * Math.PI * 1.5, rad = 92 + (i % 2) * 34;
      nodes.push({ id: s.name, label: s.name, x: r1(Math.min(NET.w - 50, Math.max(50, hx + Math.cos(a) * rad * 1.35))), y: r1(Math.min(NET.h - 20, Math.max(20, hy + Math.sin(a) * rad))), hub: false, category: cat });
      edges.push({ a: `hub:${cat}`, b: s.name, kind: "hub" });
    });
  });
  cats.forEach((c, i) => { if (cats.length > 1) edges.push({ a: `hub:${c}`, b: `hub:${cats[(i + 1) % cats.length]}`, kind: "link" }); });
  const have = new Set(skills.map((s) => s.name)), seen = new Set<string>();
  for (const step of journey) {
    const t = (step.topics ?? []).filter((x) => have.has(x));
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const k = [t[i], t[j]].sort().join("|"); if (!seen.has(k)) { seen.add(k); edges.push({ a: t[i], b: t[j], kind: "co" }); } }
  }
  return { nodes, edges };
}

export interface Ring { r: number; status: JourneyStep["status"]; title: string; index: number }
/** Concentric growth rings: the first learning step is the innermost ring; later steps grow outwards. */
export function ringsLayout(journey: readonly JourneyStep[], inner = 34, outer = 230): Ring[] {
  const n = Math.max(1, journey.length), gap = (outer - inner) / n;
  return journey.map((j, i) => ({ r: r1(inner + gap * (i + 1)), status: j.status, title: j.title, index: i }));
}
