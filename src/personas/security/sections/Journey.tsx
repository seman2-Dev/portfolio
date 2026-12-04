import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { mission, missionCounts, securityStep } from "../content";
import { SecBackdrop, Status } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";
import { cn } from "@/lib/utils";

const label = { completed: "Completed", learning: "Learning", planned: "Planned" } as const;

export function SecurityJourney() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="section-pad relative">
      <SecBackdrop tone="cyan" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="journey-title" index={sectionNumber(security, "journey")} eyebrow="Learning journey" title="Mission Path" intro="A roadmap, not a claim of mastery. Steps that lead straight to security are marked." />
        <Reveal className="mb-8">
          <p className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs">
            <span className="text-neon">{missionCounts.completed} completed</span>
            <span className="text-cyan">{missionCounts.learning} learning</span>
            <span className="text-mute">{missionCounts.planned} planned</span>
            <span className="text-mute">of {mission.length} steps</span>
          </p>
          <div role="img" aria-label={`${missionCounts.completed} completed, ${missionCounts.learning} learning, ${missionCounts.planned} planned of ${mission.length} steps`} className="mt-3 flex h-1.5 max-w-xl gap-0.5 overflow-hidden rounded-full">
            {mission.map((m) => <span key={m.title} className={cn("h-full flex-1", m.status === "completed" ? "bg-neon" : m.status === "learning" ? "bg-cyan/70" : "bg-line")} />)}
          </div>
        </Reveal>
        <ol className="relative max-w-4xl">
          <span aria-hidden className="absolute bottom-3 left-[11px] top-3 w-px bg-gradient-to-b from-neon/60 via-line to-line/30" />
          {mission.map((m, i) => {
            const sec = securityStep(m.title);
            return (
              <li key={m.title} className="relative pb-6 pl-10 last:pb-0">
                <span aria-hidden className={cn("absolute left-0 top-4 flex h-6 w-6 items-center justify-center rounded-full border bg-bg", m.status === "completed" ? "border-neon" : m.status === "learning" ? "border-cyan" : "border-line", sec && "shadow-[0_0_14px_1px_color-mix(in_srgb,var(--color-neon)_45%,transparent)]")}>
                  <span className={cn("h-2 w-2 rounded-full", m.status === "completed" ? "bg-neon" : m.status === "learning" ? "bg-cyan" : "bg-line")} />
                </span>
                <Reveal className={cn("glass p-4 sm:p-5", sec && "border-neon/35")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-mute/80">{`STEP ${String(i + 1).padStart(2, "0")}`}{sec && <span className="ml-2 text-neon">· security</span>}</span>
                    <Status tone={m.status}>{label[m.status]}</Status>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold">{m.title}</h3>
                  <p className="mt-1 text-sm text-mute">{m.description}</p>
                  {m.topics && <ul aria-label="Topics" className="mt-3 flex flex-wrap gap-1.5">{m.topics.map((t) => <li key={t} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-mute">{t}</li>)}</ul>}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
