import { Bug, Globe, KeyRound, Network, ScanLine, Search, SquareTerminal, Webhook, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { tracks, statusLabel } from "../content";
import { SecBackdrop, Status } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";

const icon: Record<string, LucideIcon> = { globe: Globe, bug: Bug, key: KeyRound, webhook: Webhook, terminal: SquareTerminal, network: Network, scan: ScanLine, search: Search };

export function SecurityTracks() {
  return (
    <section id="tracks" aria-labelledby="tracks-title" className="section-pad relative">
      <SecBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="tracks-title" index={sectionNumber(security, "tracks")} eyebrow="Learning tracks" title="Study Tracks" intro="The eight areas I am working through. Each track's status comes from the skills it draws on, not from a separate claim." />
        <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line/70 bg-line/50 sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map((t, i) => {
            const I = icon[t.icon] ?? Search;
            return (
              <li key={t.title} className="min-w-0 bg-bg/90">
                <Reveal delay={(i % 4) * 0.05} className="group relative h-full p-5 transition-colors hover:bg-white/[0.025]">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-neon transition-transform duration-300 group-hover:scale-x-100" />
                  <div className="flex items-center justify-between">
                    <I className="h-5 w-5 text-neon" aria-hidden />
                    <span className="font-mono text-[11px] text-mute/80">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug">{t.title}</h3>
                  <p className="mt-1.5 text-sm text-mute">{t.blurb}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {t.status ? <Status tone={t.status}>{statusLabel[t.status]}</Status> : <Status tone="none">Not started</Status>}
                  </div>
                  {t.related.length > 0 && <p className="mt-3 font-mono text-[11px] leading-relaxed text-mute">draws on: {t.related.map((r) => r.name).join(" · ")}</p>}
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
