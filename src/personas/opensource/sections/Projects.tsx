import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { projects } from "@/data/projects";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { EmptyState, ForestBackdrop } from "../ui";

/** Only projects that have a public repository URL are shown here. */
export function OpenSourceProjects() {
  const open = projects.filter((p) => p.repoUrl && (!p.showIn || p.showIn.includes("opensource")));
  return (
    <section id="projects" aria-labelledby="projects-title" className="section-pad relative">
      <ForestBackdrop tone="violet" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="projects-title" index={sectionNumber(opensource, "projects")} eyebrow="Projects" title="Open-source Projects" intro="Projects with a public repository you can read, run and criticise." />
        {open.length === 0 ? (
          <EmptyState title="No projects with a public repository are listed yet.">
            <p>Projects appear here when their entry in the project data has a public repository URL.</p>
            <p><Link href="/developer#projects" className="font-semibold text-accent underline-offset-4 hover:underline">See the Developer projects</Link></p>
          </EmptyState>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {open.map((p, i) => (
              <li key={p.slug}>
                <Reveal delay={i * 0.06} className="leaf-panel h-full overflow-hidden">
                  {p.image && (
                    <div className="aspect-video border-b border-line/60 bg-bg/40">
                      {/* eslint-disable-next-line @next/next/no-img-element -- owner-supplied project preview */}
                      <img src={p.image} alt={`${p.title} preview`} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="font-display text-xl font-semibold">{p.title}</h3>
                    <p className="mt-2 text-sm text-mute">{p.summary}</p>
                    <ul aria-label="Stack" className="mt-3 flex flex-wrap gap-1.5">{p.stack.map((s) => <li key={s} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-mute">{s}</li>)}</ul>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                      <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent hover:underline">Repository <ExternalLink className="h-4 w-4" aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
                      {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:text-accent">Live demo <ExternalLink className="h-4 w-4" aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>}
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
