import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { HudCorners } from "@/components/ui/Hud";
import { SecurityDashboard } from "@/components/cybersecurity/SecurityDashboard";
import { Terminal } from "@/components/terminal/Terminal";
import { labs } from "../content";
import { SecBackdrop, Status, type Tone } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";

const ribbon = [["Mode", "Educational"], ["Data", "Simulated"], ["Targets", "None"], ["Execution", "In-browser only"]] as const;
const tone: Record<string, Tone> = { "in-progress": "in-progress", planned: "planned", published: "published" };
const label: Record<string, string> = { "in-progress": "In progress", planned: "Planned", published: "Published" };

export function SecurityLabs() {
  return (
    <section id="labs" aria-labelledby="labs-title" className="section-pad relative bg-bg2/60">
      <SecBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="labs-title" index={sectionNumber(security, "labs")} eyebrow="Labs and practical experiments" title="Lab Environment" intro="Interactive demos built to explain a concept, and a ledger of labs in progress. Everything runs in your browser on made-up data and never touches a real system." />
        <Reveal className="mb-10">
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/50 sm:grid-cols-4">
            {ribbon.map(([k, v]) => (
              <div key={k} className="bg-bg/85 px-4 py-3">
                <dt className="mono-label !text-[9px]">{k}</dt>
                <dd className="mt-1 flex items-center gap-2 font-mono text-xs text-ink"><span aria-hidden className="pulse-dot h-1.5 w-1.5 rounded-full bg-neon" />{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <div className="space-y-8">
          <Reveal className="min-w-0"><SecurityDashboard /></Reveal>
          <Reveal className="min-w-0"><div className="hud relative"><HudCorners /><Terminal /></div></Reveal>
        </div>
        <Reveal className="mt-16">
          <h3 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-3xl">Lab ledger</h3>
          {labs.length ? (
            <ul className="divide-y divide-line/60 border-y border-line/60">
              {labs.map((l, i) => (
                <li key={l.title} className="grid grid-cols-1 items-center gap-x-6 gap-y-2 px-1 py-5 sm:grid-cols-[5rem_6rem_1fr_auto]">
                  <span className="font-mono text-xs text-mute/80">{`LAB-${String(i + 1).padStart(2, "0")}`}</span>
                  <span className="font-mono text-xs text-violet">{l.kind}</span>
                  <span className="min-w-0"><span className="block font-display font-semibold">{l.title}</span><span className="mt-0.5 block text-sm text-mute">{l.summary}</span></span>
                  <Status tone={tone[l.status]} className="justify-self-start sm:justify-self-end">{label[l.status]}</Status>
                </li>
              ))}
            </ul>
          ) : <p className="font-mono text-sm text-mute">{"// no labs listed yet"}</p>}
        </Reveal>
      </div>
    </section>
  );
}
