import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { EmptyState, ForestBackdrop } from "../ui";

const slots = ["Projects I contribute to", "Communities I take part in", "Talks, mentoring or maintainer roles"] as const;

/** Only genuine involvement belongs here. None is configured, so this is an honest empty clearing. */
export function CommunityEcosystem() {
  return (
    <section id="ecosystem" aria-labelledby="ecosystem-title" className="section-pad relative">
      <ForestBackdrop tone="orange" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="ecosystem-title" index={sectionNumber(opensource, "ecosystem")} eyebrow="Community" title="Community Ecosystem" intro="The other life of the forest: the projects and people around the code." />
        <div className="grid gap-5 lg:grid-cols-5">
          <EmptyState className="lg:col-span-3" title="Nothing listed yet, on purpose.">
            <p>I will only list communities and contributions that are real and verifiable. None are published here yet, so this clearing stays empty instead of borrowing someone else&apos;s project names.</p>
          </EmptyState>
          <Reveal className="lg:col-span-2">
            <ul className="space-y-3">
              {slots.map((s) => (
                <li key={s} className="flex items-center gap-3 rounded-xl border border-dashed border-line/80 px-4 py-3 text-sm text-mute"><span aria-hidden className="h-2 w-2 rounded-full border border-line" />{s}<span className="ml-auto font-mono text-[11px]">none yet</span></li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
