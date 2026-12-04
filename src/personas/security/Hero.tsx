import { ChevronDown } from "lucide-react";
import { profile } from "@/data/profile";
import { HeroBackground } from "@/components/3d/HeroBackground";
import { HeroCtas } from "@/components/hero/HeroCtas";
import { HeroTagline } from "@/components/hero/HeroTagline";
import { Radar } from "./Radar";

const readout = [["Mode", "Educational"], ["Data", "Simulated"], ["Targets", "None"], ["Claims", "None made"]] as const;

/**
 * Below `lg` the visual sits on top and the copy starts underneath it (no text over the scene).
 * From `lg` the copy is on the left and the scene or radar fills the right half.
 */
export function SecurityHero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate flex min-h-svh items-start overflow-hidden lg:items-center">
      <HeroBackground fallback={<Radar className="absolute inset-x-0 top-32 h-[34svh] lg:inset-y-0 lg:left-[50%] lg:right-4 lg:top-0 lg:h-full lg:py-[15svh]" />} />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-24 pt-[calc(8rem+38svh+1.5rem)] sm:px-8 lg:pt-32">
        <div className="max-w-2xl">
          <p className="rise mb-6 inline-flex items-center gap-2.5 rounded-full border border-neon/30 bg-neon/5 px-4 py-1.5 font-mono text-xs text-neon backdrop-blur" style={{ "--d": "0.1s" } as React.CSSProperties}>
            <span className="pulse-dot h-2 w-2 rounded-full bg-neon shadow-[0_0_10px_2px_rgb(57_255_136/0.7)]" aria-hidden />
            Security · {profile.status}
          </p>
          <h1 id="hero-title" className="font-display font-bold leading-[0.98] tracking-tight">
            <span className="rise block font-mono text-sm font-medium uppercase tracking-[0.3em] text-mute sm:text-base" style={{ "--d": "0.2s" } as React.CSSProperties}>Operator</span>
            <span className="rise text-gradient mt-3 block text-[clamp(2.7rem,7.4vw,6rem)]" style={{ "--d": "0.3s" } as React.CSSProperties}>{profile.name}</span>
            <span className="rise mt-4 block font-display text-xl font-medium text-ink sm:text-2xl" style={{ "--d": "0.45s" } as React.CSSProperties}>Cybersecurity enthusiast &amp; full-stack developer</span>
          </h1>
          <p className="rise mt-4 max-w-xl text-base leading-relaxed text-mute sm:text-lg" style={{ "--d": "0.55s" } as React.CSSProperties}>
            I build web applications and I am learning how to defend them: secure coding, web application security and Linux fundamentals. Everything on this page is a study, a lab or a simulation.
          </p>
          <div className="rise" style={{ "--d": "0.7s" } as React.CSSProperties}>
            <HeroTagline text={profile.heroTagline} />
            <HeroCtas cvUrl={profile.cvUrl} />
            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/50 sm:grid-cols-4">
              {readout.map(([k, v]) => (
                <div key={k} className="bg-bg/85 px-3.5 py-2.5">
                  <dt className="mono-label !text-[9px]">{k}</dt>
                  <dd className="mt-0.5 font-mono text-xs text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <a href="#profile" aria-label="Scroll to Profile section" className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-mute transition hover:text-neon">
        <span className="flex flex-col items-center gap-1 font-mono text-[10px] tracking-widest">SCROLL <ChevronDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" aria-hidden /></span>
      </a>
    </section>
  );
}
