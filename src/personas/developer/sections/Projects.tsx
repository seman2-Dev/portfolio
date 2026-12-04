"use client";
import { useRef, useState } from "react";
import { Check, ExternalLink, FolderGit2 } from "lucide-react";
import { projectCategories } from "@/data/projects";
import { ProjectPreview } from "@/components/projects/ProjectPreview";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import { devProjects } from "../content";
import { DevBackdrop, Pill } from "../ui";

export function DeveloperProjects() {
  const [cat, setCat] = useState<(typeof projectCategories)[number]>("All Projects");
  const [slug, setSlug] = useState(devProjects[0].slug);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  const list = cat === "All Projects" ? devProjects : devProjects.filter((p) => p.category === cat);
  const count = (c: string) => (c === "All Projects" ? devProjects.length : devProjects.filter((p) => p.category === c).length);
  const sel = list.find((p) => p.slug === slug) ?? list[0];

  const onKey = (e: React.KeyboardEvent) => {
    const i = list.findIndex((p) => p.slug === sel?.slug);
    const next = e.key === "ArrowDown" ? (i + 1) % list.length : e.key === "ArrowUp" ? (i - 1 + list.length) % list.length : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); setSlug(list[next].slug); items.current[next]?.focus();
  };

  return (
    <section id="projects" aria-labelledby="projects-title" className="section-pad relative">
      <DevBackdrop side="left" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="projects-title" index="03" eyebrow="Featured projects" title="Projects" intro="Selected projects I have built. Select one to read its details; links appear only when they exist." />

        <Reveal className="min-w-0">
          <div role="group" aria-label="Filter projects by category" className="mb-5 flex flex-wrap gap-1.5">
            {projectCategories.map((c) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
                className={cn("min-h-11 rounded-md border px-3 font-mono text-xs transition-colors lg:min-h-9", cat === c ? "border-accent/60 bg-accent/15 text-accent" : "border-line text-mute hover:border-accent/40 hover:text-ink")}>
                {c} <span className="opacity-60">{count(c)}</span>
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <p className="glass p-8 text-center font-mono text-sm text-mute">{"// no projects in this category yet"}</p>
          ) : (
            <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
              {/* master */}
              <div className="glass min-w-0 overflow-hidden lg:col-span-4">
                <p className="flex items-center gap-2 border-b border-line/80 bg-bg/40 px-4 py-2.5 font-mono text-xs text-mute"><FolderGit2 className="h-3.5 w-3.5" aria-hidden />projects/</p>
                <div role="tablist" aria-label="Projects" aria-orientation="vertical" onKeyDown={onKey} className="flex flex-col">
                  {list.map((p, i) => {
                    const on = p.slug === sel.slug;
                    return (
                      <button key={p.slug} ref={(el) => { items.current[i] = el; }} type="button" role="tab" id={`proj-tab-${p.slug}`} aria-selected={on} aria-controls="proj-panel" tabIndex={on ? 0 : -1}
                        onClick={() => setSlug(p.slug)}
                        className={cn("relative flex min-h-14 flex-col items-start gap-0.5 border-b border-line/40 px-4 py-3 text-left transition-colors last:border-0", on ? "bg-accent/10" : "hover:bg-white/[0.025]")}>
                        <span aria-hidden className={cn("absolute inset-y-0 left-0 w-0.5 transition-colors", on ? "bg-accent" : "bg-transparent")} />
                        <span className={cn("font-display text-[15px] font-semibold", on ? "text-ink" : "text-ink/80")}>{p.title}</span>
                        <span className="font-mono text-[11px] text-mute">{p.category}{p.featured && <span className="ml-2 text-accent">★ featured</span>}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* detail */}
              <div id="proj-panel" role="tabpanel" aria-labelledby={`proj-tab-${sel.slug}`} tabIndex={0} className="glass min-w-0 overflow-hidden lg:col-span-8" data-testid="project-detail">
                <div className="flex items-center justify-between gap-3 border-b border-line/80 bg-bg/40 px-4 py-2.5">
                  <p className="truncate font-mono text-xs text-mute">projects/{sel.slug}.md</p>
                  <Pill tone="cyan">{sel.category}</Pill>
                </div>
                <div className="grid grid-cols-1 gap-0 md:grid-cols-2">
                  <div className="relative aspect-[16/10] border-b border-line/60 md:aspect-auto md:border-b-0 md:border-r">
                    {sel.image
                      // eslint-disable-next-line @next/next/no-img-element -- optional owner-supplied screenshot; dimensions unknown
                      ? <img src={sel.image} alt={`${sel.title} screenshot`} className="h-full w-full object-cover" />
                      : <ProjectPreview kind={sel.preview} title={sel.title} />}
                    {!sel.image && <span className="absolute bottom-2 left-2 rounded bg-bg/80 px-2 py-0.5 font-mono text-[10px] text-mute">illustrative preview</span>}
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="font-display text-2xl font-bold">{sel.title}</h3>
                    <p className="mt-2 text-sm font-medium text-cyan">{sel.summary}</p>
                    <p className="mt-3 text-sm leading-relaxed text-mute">{sel.description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-6 border-t border-line/60 p-5 sm:grid-cols-2 sm:p-6">
                  <div>
                    <h4 className="mono-label mb-3">Stack</h4>
                    <ul className="flex flex-wrap gap-1.5">{sel.stack.map((t) => (<li key={t}><Pill tone="mute">{t}</Pill></li>))}</ul>
                    <h4 className="mono-label mb-3 mt-6">Links</h4>
                    {sel.repoUrl || sel.liveUrl ? (
                      <div className="flex flex-wrap gap-2">
                        {sel.repoUrl && <a href={sel.repoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold transition hover:border-accent/60 hover:text-accent"><GithubIcon className="h-4 w-4" aria-hidden />Source<span className="sr-only"> (opens in a new tab)</span></a>}
                        {sel.liveUrl && <a href={sel.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-bg transition hover:brightness-110"><ExternalLink className="h-4 w-4" aria-hidden />Live<span className="sr-only"> (opens in a new tab)</span></a>}
                      </div>
                    ) : (
                      <p className="font-mono text-xs leading-relaxed text-mute">{"// no public repository or live URL for this project yet"}</p>
                    )}
                  </div>
                  <div>
                    <h4 className="mono-label mb-3">What it does</h4>
                    <ul className="space-y-2">{sel.features.map((f) => (<li key={f} className="flex gap-2.5 text-sm text-ink/90"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />{f}</li>))}</ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
