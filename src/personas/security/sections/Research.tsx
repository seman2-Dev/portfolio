import { FileText, Search } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { notes, publishedWriteups } from "../content";
import { Panel, SecBackdrop, Status, type Tone } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";

const tone: Record<string, Tone> = { "in-progress": "in-progress", planned: "planned", published: "published" };
const label: Record<string, string> = { "in-progress": "In progress", planned: "Planned", published: "Published" };

export function SecurityResearch() {
  return (
    <section id="research" aria-labelledby="research-title" className="section-pad relative">
      <SecBackdrop tone="cyan" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="research-title" index={sectionNumber(security, "research")} eyebrow="Security research and writeups" title="Notes & Writeups" intro="Study notes and reading, kept honestly: nothing counts as published until it has a link." />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:col-span-7">
            <Panel label="Working notes" right={`${notes.length} entries`}>
              {notes.length ? (
                <ul className="divide-y divide-line/50">
                  {notes.map((n) => {
                    const I = n.kind === "Research" ? Search : FileText;
                    return (
                      <li key={n.title} className="flex gap-4 p-4">
                        <I className="mt-1 h-4 w-4 shrink-0 text-cyan" aria-hidden />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-display font-semibold">{n.title}</h3>
                            <Status tone={tone[n.status]}>{label[n.status]}</Status>
                          </div>
                          <p className="mt-1 text-sm text-mute">{n.summary}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="p-4 font-mono text-sm text-mute">{"// no notes listed yet"}</p>}
            </Panel>
          </Reveal>
          <Reveal className="min-w-0 lg:col-span-5" delay={0.1}>
            <Panel label="Published writeups" right={`${publishedWriteups.length} published`} className="h-full">
              {publishedWriteups.length ? (
                <ul className="divide-y divide-line/50">
                  {publishedWriteups.map((w) => (
                    <li key={w.title}><a href={w.href} className="block min-h-11 p-4 transition hover:bg-white/[0.025]"><span className="block font-display font-semibold">{w.title}</span><span className="mt-1 block text-sm text-mute">{w.summary}</span></a></li>
                  ))}
                </ul>
              ) : (
                <div className="p-5">
                  <p className="font-display text-lg font-semibold">Nothing published yet</p>
                  <p className="mt-2 text-sm leading-relaxed text-mute">No vulnerability reports, advisories or articles exist yet, so none are shown. When a write-up is real, set its status to published and add its link in <span className="font-mono text-xs text-ink">src/data/lab.ts</span> and it appears here.</p>
                </div>
              )}
            </Panel>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
