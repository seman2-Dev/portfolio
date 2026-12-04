import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { skills } from "@/data/skills";
import { journey } from "@/data/journey";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { ForestBackdrop } from "../ui";
import { myceliumLayout, NET } from "../network";

const tone: Record<string, string> = { Frontend: "#2de2e6", Backend: "#19c3b1", Tools: "#8e5bff", Cybersecurity: "#e24db4" };

export function ToolsMycelium() {
  const { nodes, edges } = myceliumLayout(skills, journey);
  const at = new Map(nodes.map((n) => [n.id, n] as const));
  const cats = [...new Set(skills.map((s) => s.category))];
  return (
    <section id="tools" aria-labelledby="tools-title" className="section-pad relative">
      <ForestBackdrop tone="violet" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="tools-title" index={sectionNumber(opensource, "tools")} eyebrow="Technologies" title="Tools & Mycelium" intro="Technologies grouped by area. A thin thread joins two of them when they appear in the same learning step of the journey. No proficiency is implied." />
        <Reveal className="leaf-panel p-3 sm:p-6">
          <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Technology network, scrollable on small screens">
          <svg viewBox={`0 0 ${NET.w} ${NET.h}`} className="h-auto w-full min-w-[820px]" role="img" aria-label={`Network of ${skills.length} technologies in ${cats.length} groups. The same information is listed below.`}>
            {edges.map((e, i) => { const a = at.get(e.a), b = at.get(e.b); if (!a || !b) return null; const mx = (a.x + b.x) / 2 + (a.y - b.y) * 0.12, my = (a.y + b.y) / 2 + (b.x - a.x) * 0.12;
              return <path key={i} d={`M${a.x} ${a.y} Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}`} fill="none" stroke={e.kind === "co" ? "#8e5bff" : "#2de2e6"} strokeOpacity={e.kind === "hub" ? 0.35 : e.kind === "link" ? 0.18 : 0.55} strokeWidth={e.kind === "hub" ? 1.2 : 1.6} strokeDasharray={e.kind === "link" ? "3 6" : undefined} />; })}
            {nodes.map((n) => (
              <g key={n.id}>
                <circle cx={n.x} cy={n.y} r={n.hub ? 11 : 5} fill={tone[n.category] ?? "#2de2e6"} opacity={n.hub ? 0.95 : 0.8} />
                {n.hub && <circle cx={n.x} cy={n.y} r={22} fill="none" stroke={tone[n.category] ?? "#2de2e6"} strokeOpacity={0.35} />}
                <text x={n.x} y={n.y + (n.hub ? -20 : 17)} textAnchor="middle" fontSize={n.hub ? 15 : 12} fill={n.hub ? "#e8f6f5" : "#8fb0b5"} fontFamily="var(--font-mono)">{n.label}</text>
              </g>
            ))}
          </svg>
          </div>
        </Reveal>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cats.map((c) => (
            <div key={c} className="rounded-xl border border-line/70 bg-bg/40 p-4">
              <dt className="mono-label" style={{ color: tone[c] }}>{c}</dt>
              <dd className="mt-2 text-sm text-mute">{skills.filter((s) => s.category === c).map((s) => s.name).join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
