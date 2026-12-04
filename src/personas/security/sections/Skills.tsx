import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { skillDomains, skillTotals, statusLabel } from "../content";
import { Panel, SecBackdrop, Status } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";

export function SecuritySkills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section-pad relative bg-bg2/50">
      <SecBackdrop tone="cyan" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="skills-title" index={sectionNumber(security, "skills")} eyebrow="Skills and technologies" title="Capability Matrix" intro="Grouped by what each skill is for. Status is a plain label of where I am with it. No proficiency scores are shown, because they would be made up." />
        <Reveal className="mb-8">
          <p className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-mute">
            <span>{skillTotals.listed} listed</span>
            <span className="text-cyan">{skillTotals.learning} learning</span>
            <span className="text-neon">{skillTotals.practicing} practising</span>
            <span>{skillTotals.planned} planned</span>
            <span>{skillTotals.listed - skillTotals.learning - skillTotals.practicing - skillTotals.planned} listed without a status</span>
          </p>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {skillDomains.map((d, i) => (
            <Reveal key={d.id} delay={i * 0.05} className="min-w-0">
              <Panel label={d.title} right={`${d.items.length} items`} className="h-full">
                <p className="px-4 pt-4 text-sm text-mute">{d.blurb}</p>
                <ul className="mt-3 divide-y divide-line/40 px-4 pb-2">
                  {d.items.map((s) => (
                    <li key={s.name} className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                      <span className="text-sm font-medium text-ink">{s.name}</span>
                      {s.status ? <Status tone={s.status}>{statusLabel[s.status]}</Status> : <Status tone="none">Listed</Status>}
                    </li>
                  ))}
                </ul>
              </Panel>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
