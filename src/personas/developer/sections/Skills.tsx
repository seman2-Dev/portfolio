"use client";
import { useState } from "react";
import type { LearningStatus, Skill } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import { devSkillLayers, devSkills } from "../content";
import { DevBackdrop, Pill } from "../ui";

const STATUS: Record<LearningStatus, { label: string; tone: "accent" | "cyan" | "warn" }> = {
  practicing: { label: "Practising", tone: "accent" },
  learning: { label: "Learning", tone: "cyan" },
  planned: { label: "Planned", tone: "warn" },
};
const tabs = ["All", ...devSkillLayers] as const;

export function DeveloperSkills() {
  const [layer, setLayer] = useState<(typeof tabs)[number]>("All");
  const rows: Skill[] = layer === "All" ? devSkills : devSkills.filter((s) => s.category === layer);
  const count = (t: string) => (t === "All" ? devSkills.length : devSkills.filter((s) => s.category === t).length);
  const n = (s: LearningStatus | undefined) => devSkills.filter((x) => x.status === s).length;

  return (
    <section id="skills" aria-labelledby="skills-title" className="section-pad relative">
      <DevBackdrop side="left" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="skills-title" index="02" eyebrow="Technical skills" title="Stack & Dependencies" intro="The technologies I work with, listed like a dependency table. Status is self-reported; there are no proficiency percentages." />

        <Reveal className="min-w-0">
          <div className="glass overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 bg-bg/40 px-4 py-3">
              <p className="font-mono text-xs text-mute"><span aria-hidden className="mr-2 text-accent">$</span>npm ls --depth=0 <span className="text-mute/80">· {devSkills.length} listed</span></p>
              <div role="group" aria-label="Filter technologies by layer" className="flex flex-wrap gap-1.5">
                {tabs.map((t) => (
                  <button key={t} type="button" aria-pressed={layer === t} onClick={() => setLayer(t)}
                    className={cn("min-h-11 rounded-md border px-3 font-mono text-xs transition-colors lg:min-h-9", layer === t ? "border-accent/60 bg-accent/15 text-accent" : "border-line text-mute hover:border-accent/40 hover:text-ink")}>
                    {t} <span className="opacity-60">{count(t)}</span>
                  </button>
                ))}
              </div>
            </div>

            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">Technologies, their layer and self-reported learning status</caption>
              <thead>
                <tr className="border-b border-line/70 font-mono text-[11px] uppercase tracking-widest text-mute">
                  <th scope="col" className="px-4 py-3 font-medium">Package</th>
                  <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">Layer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody data-testid="skills-rows">
                {rows.map((s) => (
                  <tr key={s.name} className="border-b border-line/40 transition-colors last:border-0 hover:bg-white/[0.025]">
                    <th scope="row" className="px-4 py-3 font-mono text-[13px] font-medium text-ink">{s.name}{s.note && <span className="block font-sans text-xs font-normal text-mute">{s.note}</span>}</th>
                    <td className="hidden px-4 py-3 font-mono text-xs text-mute sm:table-cell">{s.category}</td>
                    <td className="px-4 py-3">{s.status ? <Pill tone={STATUS[s.status].tone}>{STATUS[s.status].label}</Pill> : <span className="font-mono text-xs text-mute"><span aria-hidden>—</span><span className="sr-only">no status set</span></span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="border-t border-line/70 bg-bg/30 px-4 py-3 font-mono text-[11px] text-mute">
              {`${n("learning")} learning · ${n("practicing")} practising · ${n("planned")} planned · ${devSkills.filter((s) => !s.status).length} with no status set`}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
