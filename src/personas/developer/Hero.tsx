import { ArrowRight, ChevronDown, Compass, Download } from "lucide-react";
import { profile } from "@/data/profile";
import { devHero } from "./content";
import { HeroStage } from "./HeroStage";

export function DeveloperHero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate flex min-h-svh items-center overflow-hidden">
      <div aria-hidden className="dev-blueprint" />
      <div aria-hidden className="dev-glow -left-40 top-1/4 h-[30rem] w-[30rem] bg-accent/15" />
      <div aria-hidden className="dev-glow -right-32 bottom-0 h-[26rem] w-[26rem] bg-cyan/10" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-14 px-5 pb-24 pt-36 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pt-32">
        <div className="min-w-0 lg:col-span-6">
          <p className="rise mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-mute" style={{ "--d": "0.05s" } as React.CSSProperties}>
            <span className="text-mute">nexora / <span className="text-accent">developer</span></span>
            <span className="inline-flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1 text-accent">
              <span aria-hidden className="pulse-dot h-1.5 w-1.5 rounded-full bg-accent" />{profile.status}
            </span>
            {profile.location && <span>{profile.location}</span>}
          </p>

          <h1 id="hero-title" className="font-display font-bold leading-[0.98] tracking-tight">
            <span className="rise block font-mono text-sm font-medium uppercase tracking-[0.28em] text-mute" style={{ "--d": "0.12s" } as React.CSSProperties}>Hello, I&apos;m</span>
            <span className="rise mt-3 block break-words text-[clamp(2.6rem,6.6vw,5.6rem)] text-ink" style={{ "--d": "0.2s" } as React.CSSProperties}>{profile.name}</span>
            <span className="rise mt-3 block bg-gradient-to-r from-accent via-cyan to-cyan bg-clip-text text-[clamp(1.5rem,3.2vw,2.5rem)] text-transparent" style={{ "--d": "0.3s" } as React.CSSProperties}>{devHero.role}</span>
          </h1>

          <p className="rise mt-6 max-w-xl text-base leading-relaxed text-mute sm:text-lg" style={{ "--d": "0.42s" } as React.CSSProperties}>{devHero.intro}</p>
          <p className="rise mt-5 font-mono text-sm text-cyan" style={{ "--d": "0.5s" } as React.CSSProperties}><span aria-hidden className="mr-2 text-accent">&gt;</span>{devHero.tagline}</p>

          <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--d": "0.6s" } as React.CSSProperties}>
            <a href="#projects" className="group inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-bg transition hover:brightness-110 hover:shadow-[0_0_32px_-6px_var(--color-accent)]">
              Explore Projects <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
            </a>
            <a href="#journey" className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line bg-surface/60 px-6 text-sm font-semibold text-ink transition hover:border-accent/60 hover:text-accent">
              <Compass className="h-4 w-4" aria-hidden /> View Development Journey
            </a>
            {profile.cvUrl && (
              <a href={profile.cvUrl} download className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-line px-6 text-sm font-semibold text-mute transition hover:border-cyan/60 hover:text-cyan">
                <Download className="h-4 w-4" aria-hidden /> Download CV
              </a>
            )}
          </div>
        </div>

        <div className="rise min-w-0 lg:col-span-6" style={{ "--d": "0.35s" } as React.CSSProperties}>
          <HeroStage />
        </div>
      </div>

      <a href="#about" aria-label="Scroll to About section" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-mute transition hover:text-accent">
        <span className="flex flex-col items-center gap-1 font-mono text-[10px] tracking-widest">SCROLL <ChevronDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" aria-hidden /></span>
      </a>
    </section>
  );
}
