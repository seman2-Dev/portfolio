import { ExternalLink } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectPreview } from "@/components/projects/ProjectPreview";
import { secProjects } from "../content";
import { SecBackdrop, Status } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

function Case({ p, i, lead }: { p: Project; i: number; lead: boolean }) {
  return (
    <article className={cn("hud glass relative h-full min-w-0 overflow-hidden", lead && "lg:col-span-2 lg:grid lg:grid-cols-2")}>
      <span aria-hidden className="hud-c tl" /><span aria-hidden className="hud-c tr" /><span aria-hidden className="hud-c bl" /><span aria-hidden className="hud-c br" />
      <div className={cn("relative aspect-[16/10] border-b border-line/60", lead && "lg:aspect-auto lg:min-h-72 lg:border-b-0 lg:border-r")}>
        {p.image
          // eslint-disable-next-line @next/next/no-img-element -- optional owner-supplied screenshot; dimensions unknown
          ? <img src={p.image} alt={`${p.title} screenshot`} className="h-full w-full object-cover" />
          : <ProjectPreview kind={p.preview} title={p.title} />}
        {!p.image && <span className="absolute bottom-2 left-2 rounded bg-bg/80 px-2 py-0.5 font-mono text-[10px] text-mute">illustrative preview</span>}
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-mute/80">{`CASE-${String(i + 1).padStart(2, "0")}`}</span>
          <Status tone="learning">{p.category}</Status>
        </div>
        <h3 className="mt-3 font-display text-2xl font-bold">{p.title}</h3>
        <p className="mt-2 text-sm font-medium text-cyan">{p.summary}</p>
        <p className="mt-3 text-sm leading-relaxed text-mute">{p.description}</p>
        <h4 className="mono-label mb-2 mt-5">Features</h4>
        <ul className="space-y-1.5 text-sm text-ink/90">{p.features.map((f) => <li key={f} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neon" />{f}</li>)}</ul>
        <ul aria-label="Stack" className="mt-5 flex flex-wrap gap-1.5">{p.stack.map((t) => <li key={t} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-mute">{t}</li>)}</ul>
        <div className="mt-5">
          {p.repoUrl || p.liveUrl ? (
            <div className="flex flex-wrap gap-2">
              {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold transition hover:border-neon/60">Repository <ExternalLink className="h-4 w-4" aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>}
              {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-neon px-4 text-sm font-semibold text-bg transition hover:brightness-110">Live demo <ExternalLink className="h-4 w-4" aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>}
            </div>
          ) : <p className="font-mono text-xs text-mute">{"// no public repository or live URL yet"}</p>}
        </div>
      </div>
    </article>
  );
}

export function SecurityProjects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="section-pad relative bg-bg2/50">
      <SecBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="projects-title" index={sectionNumber(security, "projects")} eyebrow="Security projects" title="Case Files" intro="Things that are actually built into this site, ordered by how directly they relate to security. Each is a demo or a learning build." />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {secProjects.map((p, i) => <Reveal key={p.slug} delay={(i % 2) * 0.05} className={cn("min-w-0", i === 0 && "lg:col-span-2")}><Case p={p} i={i} lead={i === 0} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}
