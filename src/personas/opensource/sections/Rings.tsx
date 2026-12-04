import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { journey } from "@/data/journey";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { ForestBackdrop } from "../ui";
import { ringsLayout } from "../network";
import { cn } from "@/lib/utils";

const label = { completed: "Completed", learning: "Learning", planned: "Planned" } as const;
const stroke = { completed: "#2de2e6", learning: "#19c3b1", planned: "#1d3a45" } as const;

export function GrowthRings() {
  const rings = ringsLayout(journey), counts = { completed: 0, learning: 0, planned: 0 };
  journey.forEach((j) => counts[j.status]++);
  return (
    <section id="rings" aria-labelledby="rings-title" className="section-pad relative">
      <ForestBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="rings-title" index={sectionNumber(opensource, "rings")} eyebrow="Learning journey" title="Growth Rings" intro="Like a tree, the oldest step is at the heart and each new step wraps around it. A roadmap, not a claim of mastery." />
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <Reveal className="mx-auto w-full max-w-md lg:col-span-5">
            <svg viewBox="-250 -250 500 500" className="h-auto w-full" role="img" aria-label={`${journey.length} growth rings: ${counts.completed} completed, ${counts.learning} learning, ${counts.planned} planned. The same information is listed alongside.`}>
              <circle r={30} fill="#0b2630" stroke="#2de2e6" strokeOpacity={0.5} />
              {rings.map((r) => <circle key={r.index} r={r.r} fill="none" stroke={stroke[r.status]} strokeWidth={r.status === "planned" ? 1.4 : 3.2} strokeDasharray={r.status === "learning" ? "9 7" : r.status === "planned" ? "2 7" : undefined} strokeOpacity={r.status === "planned" ? 0.9 : 0.85} />)}
              <text y={5} textAnchor="middle" fontSize={13} fill="#8fb0b5" fontFamily="var(--font-mono)">start</text>
            </svg>
          </Reveal>
          <div className="lg:col-span-7">
            <p className="mb-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs"><span className="text-accent">{counts.completed} completed</span><span className="text-cyan">{counts.learning} learning</span><span className="text-mute">{counts.planned} planned</span></p>
            <ol className="grid gap-2 sm:grid-cols-2">
              {journey.map((j, i) => (
                <li key={j.title} className="flex items-start gap-3 rounded-xl border border-line/70 bg-bg/40 px-4 py-3">
                  <span aria-hidden className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border", j.status === "completed" ? "border-accent bg-accent" : j.status === "learning" ? "border-cyan" : "border-line")} />
                  <span className="min-w-0"><span className="block text-sm font-semibold text-ink">{`${i + 1}. ${j.title}`}</span><span className="font-mono text-[11px] text-mute">{label[j.status]}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
