import { ArrowRight, ChevronDown, Download, Waves } from "lucide-react";
import { profile } from "@/data/profile";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { ForestArt } from "./forest/ForestArt";
import { ForestStage } from "./forest/ForestStage";

/**
 * Below `lg` the artwork sits on top and the copy starts underneath it (no text over the scene).
 * From `lg` the copy is on the left over a dark gradient panel and the artwork fills the view.
 */
export function OpenSourceHero({ githubUrl }: { githubUrl?: string }) {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate flex min-h-svh items-start overflow-hidden lg:items-center">
      <ForestStage className="absolute inset-x-0 top-0 h-[52svh] lg:inset-0 lg:h-full">
        <ForestArt />
      </ForestStage>
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-bg via-bg/80 to-transparent lg:block lg:w-[68%]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[40svh] h-[14svh] bg-gradient-to-b from-transparent to-bg lg:hidden" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-[calc(52svh+1rem)] sm:px-8 lg:pt-32">
        <div className="max-w-2xl">
          <p className="rise mb-6 inline-flex items-center gap-2.5 rounded-full border border-neon/30 bg-neon/5 px-4 py-1.5 font-mono text-xs text-neon backdrop-blur" style={{ "--d": "0.1s" } as React.CSSProperties}>
            <span className="pulse-dot h-2 w-2 rounded-full bg-neon shadow-[0_0_10px_2px_rgb(45_226_230/0.7)]" aria-hidden />
            Open Source · {profile.status}
          </p>
          <h1 id="hero-title" className="font-display font-semibold leading-[1.0] tracking-tight">
            <span className="rise block font-mono text-sm font-medium uppercase tracking-[0.3em] text-mute sm:text-base" style={{ "--d": "0.2s" } as React.CSSProperties}>The digital forest</span>
            <span className="rise mt-3 block text-[clamp(2.6rem,7vw,5.6rem)] text-ink" style={{ "--d": "0.3s" } as React.CSSProperties}>{profile.name}</span>
            <span className="rise text-gradient mt-3 block text-2xl font-medium sm:text-3xl" style={{ "--d": "0.45s" } as React.CSSProperties}>Learning, building and sharing in the open</span>
          </h1>
          <p className="rise mt-5 max-w-xl text-base leading-relaxed text-mute sm:text-lg" style={{ "--d": "0.55s" } as React.CSSProperties}>
            Open source is how I learn: read real code, build in public, and give back what I can. This forest only grows from real data. Repositories and contributions appear when a GitHub profile is connected; otherwise you will see a clearly labelled empty clearing.
          </p>
          <div className="rise mt-9 flex flex-wrap gap-3" style={{ "--d": "0.7s" } as React.CSSProperties}>
            <a href="#grove" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-neon px-7 py-3 text-sm font-semibold text-bg transition hover:shadow-[0_0_44px_-6px_rgb(45_226_230/0.7)]">
              Walk the Grove <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
            </a>
            <a href="#river" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-neon/40 bg-neon/5 px-7 py-3 text-sm font-semibold text-neon backdrop-blur transition hover:bg-neon/15">
              <Waves className="h-4 w-4" aria-hidden /> Follow the River
            </a>
            {githubUrl && (
              <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-bg/40 px-7 py-3 text-sm font-semibold text-ink backdrop-blur transition hover:border-ink/50">
                <GithubIcon className="h-4 w-4" /> GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {profile.cvUrl && (
              <a href={profile.cvUrl} download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-bg/40 px-7 py-3 text-sm font-semibold text-ink backdrop-blur transition hover:border-ink/50">
                <Download className="h-4 w-4" aria-hidden /> Download CV
              </a>
            )}
          </div>
        </div>
      </div>
      <a href="#forest" aria-label="Scroll to the Forest section" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-mute transition hover:text-neon">
        <span className="flex flex-col items-center gap-1 font-mono text-[10px] tracking-widest">SCROLL <ChevronDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" aria-hidden /></span>
      </a>
    </section>
  );
}
