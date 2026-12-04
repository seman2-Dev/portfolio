import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { ForestBackdrop } from "../ui";

const principles = [
  { title: "Read before you write", text: "Real projects are the best textbook. I study how maintained code is structured, tested and reviewed before I add to it." },
  { title: "Build where others can see", text: "Work in public is held to a higher standard: readable commits, honest documentation and clear licences." },
  { title: "Give back what you can", text: "Bug reports, documentation fixes and small patches count. Nothing is claimed here until it exists." },
] as const;

export function ForestPhilosophy() {
  return (
    <section id="forest" aria-labelledby="forest-title" className="section-pad relative">
      <ForestBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="forest-title" index={sectionNumber(opensource, "forest")} eyebrow="Philosophy" title="The Digital Forest" intro="A forest is many small things growing together. These are the principles this page is organised around. They are intentions, not a record of achievements." />
        <ul className="grid gap-5 md:grid-cols-3">
          {principles.map((p, i) => (
            <li key={p.title}>
              <Reveal delay={i * 0.08} className="leaf-panel h-full p-6">
                <p className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-display text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{p.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
