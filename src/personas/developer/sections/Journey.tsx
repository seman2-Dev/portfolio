"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { JourneyStatus } from "@/types";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import { devJourney, laneOrder, lanes, type Lane } from "../content";
import { DevBackdrop, Pill } from "../ui";

const LANE_W = 16; // px between branch lines
const PAD = 11; // left padding inside the graph gutter
const NODE_Y = 22; // node centre, aligned with the row title
const GUTTER = PAD * 2 + LANE_W * (laneOrder.length - 1);
const laneX = (l: Lane) => PAD + laneOrder.indexOf(l) * LANE_W;

const STATUS: Record<JourneyStatus, { label: string; tone: "accent" | "cyan" | "warn" }> = {
  completed: { label: "Completed", tone: "accent" }, learning: { label: "Learning", tone: "cyan" }, planned: { label: "Planned", tone: "warn" },
};

/** Index range each lane is active for, so its line can span the rows in between. */
const span: Record<Lane, [number, number]> = Object.fromEntries(
  laneOrder.map((l) => {
    const ix = devJourney.map((s, i) => (s.lane === l ? i : -1)).filter((i) => i >= 0);
    // The main trunk continues to the last row: side branches (backend, security) leave from it.
    return [l, [Math.min(...ix), l === "main" ? devJourney.length - 1 : Math.max(...ix)]];
  }),
) as Record<Lane, [number, number]>;

function Node({ lane, status }: { lane: Lane; status: JourneyStatus }) {
  const c = lanes[lane].color;
  return (
    <g transform={`translate(${laneX(lane)} ${NODE_Y})`}>
      {status === "learning" && <circle r="9" fill="none" stroke={c} strokeOpacity=".35" className="pulse-dot" />}
      <circle r="5.5" fill={status === "completed" ? c : "var(--color-bg)"} stroke={c} strokeWidth="2" strokeDasharray={status === "planned" ? "2.5 2.5" : undefined} />
    </g>
  );
}

function Graph({ i, lane, status }: { i: number; lane: Lane; status: JourneyStatus }) {
  const prevMain = (() => { for (let k = i - 1; k >= 0; k--) if (devJourney[k].lane === "main") return k; return -1; })();
  const first = span[lane][0] === i;
  const curves: React.ReactNode[] = [];
  // Branch out from main at the first row of a side lane.
  if (lane !== "main" && first && prevMain >= 0) curves.push(<path key="out" d={`M ${laneX("main")} 0 C ${laneX("main")} ${NODE_Y * 0.7}, ${laneX(lane)} ${NODE_Y * 0.3}, ${laneX(lane)} ${NODE_Y}`} fill="none" stroke={lanes[lane].color} strokeWidth="2" />);
  // Merge back into main when a main step follows a side lane (frontend → full-stack).
  if (lane === "main" && i > 0) {
    for (const l of laneOrder) if (l !== "main" && span[l][1] === i - 1 && l === "frontend") curves.push(<path key={`m-${l}`} d={`M ${laneX(l)} 0 C ${laneX(l)} ${NODE_Y * 0.7}, ${laneX("main")} ${NODE_Y * 0.3}, ${laneX("main")} ${NODE_Y}`} fill="none" stroke={lanes[l].color} strokeWidth="2" />);
  }
  return (
    <>
      {/* continuous lane lines behind the row */}
      <svg aria-hidden width={GUTTER} className="absolute inset-y-0 left-0 h-full" preserveAspectRatio="none">
        {laneOrder.map((l) => {
          const [a, b] = span[l];
          if (i < a || i > b) return null;
          const top = i === a ? NODE_Y : 0;
          // The frontend lane runs to the bottom of its last row, where it merges back into main.
          const bottom = i === b && l !== "frontend" ? NODE_Y : "100%";
          return <line key={l} x1={laneX(l)} x2={laneX(l)} y1={top} y2={bottom} stroke={lanes[l].color} strokeWidth="2" strokeOpacity={l === "security" ? 0.7 : 1} />;
        })}
      </svg>
      <svg aria-hidden width={GUTTER} height={NODE_Y * 2} className="absolute left-0 top-0 overflow-visible">{curves}<Node lane={lane} status={status} /></svg>
    </>
  );
}

export function DeveloperJourney() {
  const [open, setOpen] = useState<number | null>(null);
  const count = (s: JourneyStatus) => devJourney.filter((j) => j.status === s).length;

  return (
    <section id="journey" aria-labelledby="journey-title" className="section-pad relative">
      <DevBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="journey-title" index="05" eyebrow="Development journey" title="Git Log of My Learning" intro="A roadmap drawn as a branch graph. Statuses are honest, and a planned step is not a claim of mastery." />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:col-span-4 lg:sticky lg:top-24">
            <div className="glass p-5">
              <p className="mono-label mb-4">Branches</p>
              <ul className="space-y-2.5">
                {laneOrder.map((l) => (<li key={l} className="flex items-center gap-3 font-mono text-xs text-ink/90"><span aria-hidden className="h-0.5 w-6 rounded" style={{ background: lanes[l].color }} />{lanes[l].label}</li>))}
              </ul>
              <p className="mono-label mb-3 mt-6">Status</p>
              <ul className="space-y-2.5 font-mono text-xs text-ink/90">
                <li className="flex items-center gap-3"><svg aria-hidden width="14" height="14"><circle cx="7" cy="7" r="5" fill="var(--color-accent)" stroke="var(--color-accent)" strokeWidth="2" /></svg>Completed <span className="ml-auto text-mute">{count("completed")}</span></li>
                <li className="flex items-center gap-3"><svg aria-hidden width="14" height="14"><circle cx="7" cy="7" r="5" fill="var(--color-bg)" stroke="var(--color-accent)" strokeWidth="2" /></svg>Learning <span className="ml-auto text-mute">{count("learning")}</span></li>
                <li className="flex items-center gap-3"><svg aria-hidden width="14" height="14"><circle cx="7" cy="7" r="5" fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeDasharray="2.5 2.5" /></svg>Planned <span className="ml-auto text-mute">{count("planned")}</span></li>
              </ul>
            </div>
          </Reveal>

          <Reveal className="min-w-0 lg:col-span-8" delay={0.08}>
            <ol className="glass divide-y divide-line/40 overflow-hidden" aria-label="Learning roadmap">
              {devJourney.map((s, i) => {
                const isOpen = open === i;
                return (
                  <li key={s.title} className="relative" style={{ paddingLeft: GUTTER }}>
                    <Graph i={i} lane={s.lane} status={s.status} />
                    <button type="button" aria-expanded={isOpen} aria-controls={`jr-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex min-h-14 w-full items-start gap-3 py-3 pr-4 text-left transition-colors hover:bg-white/[0.02]">
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[15px] font-semibold leading-snug text-ink">{s.title}</span>
                        <span className="mt-0.5 block text-sm text-mute">{s.description}</span>
                      </span>
                      <span className="mt-0.5 flex shrink-0 items-center gap-2"><Pill tone={STATUS[s.status].tone} className="hidden sm:inline-flex">{STATUS[s.status].label}</Pill><ChevronDown className={cn("h-4 w-4 text-mute transition-transform", isOpen && "rotate-180")} aria-hidden /></span>
                    </button>
                    <div id={`jr-${i}`} hidden={!isOpen} className="pb-4 pr-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Pill tone={STATUS[s.status].tone} className="sm:hidden">{STATUS[s.status].label}</Pill>
                        <Pill tone="mute">branch: {lanes[s.lane].label}</Pill>
                        {s.period && <Pill tone="mute">{s.period}</Pill>}
                        {s.topics?.map((t) => (<Pill key={t} tone="mute">{t}</Pill>))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
