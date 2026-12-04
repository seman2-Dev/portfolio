import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { profile } from "@/data/profile";
import { Panel, SecBackdrop } from "../ui";
import { sectionNumber } from "../../numbering";
import { security } from "../config";

/** Facts that exist only when the owner adds them; until then each row says so plainly. */
const ledger = [
  ["Professional security experience", "None claimed"],
  ["Certifications", "None listed"],
  ["Vulnerability disclosures", "None"],
  ["Bug bounty results", "None"],
  ["Published research", "None yet"],
] as const;

export function SecurityProfile() {
  const edu = profile.education[0];
  const rows: [string, string][] = [
    ["Focus", profile.focus],
    ["Status", profile.status],
    ["Education", edu.program],
    ["Institution", edu.institution ?? "not added yet"],
    ...(edu.period ? [["Period", edu.period] as [string, string]] : []),
    ...(profile.location ? [["Location", profile.location] as [string, string]] : []),
  ];
  return (
    <section id="profile" aria-labelledby="profile-title" className="section-pad relative">
      <SecBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="profile-title" index={sectionNumber(security, "profile")} eyebrow="Security profile" title="Operator Profile" intro="Who is behind the console, and exactly what is and is not being claimed." />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:col-span-7">
            <p className="font-display text-2xl font-semibold leading-snug sm:text-3xl">{profile.about.headline}</p>
            <p className="mt-5 text-base leading-relaxed text-ink/90 sm:text-lg">{profile.about.lead}</p>
            {profile.about.paragraphs.map((p) => <p key={p} className="mt-4 leading-relaxed text-mute">{p}</p>)}
            <h3 className="mono-label mb-3 mt-10 !text-neon">{"// Operating principles"}</h3>
            <ol className="border-t border-line/60">
              {[["Authorised only", "Practice happens in labs and on systems I own. Nothing here touches a live target."], ["Defence first", "Each topic is studied from the side of the person who has to fix it."], ["Write it down", "If I learn it, I note it. If it is not written down, it is not listed as done."]].map(([t, d], i) => (
                <li key={t} className="flex gap-4 border-b border-line/60 py-4">
                  <span className="w-6 shrink-0 font-mono text-[11px] text-mute/80">{String(i + 1).padStart(2, "0")}</span>
                  <span><span className="block font-display font-semibold">{t}</span><span className="mt-0.5 block text-sm text-mute">{d}</span></span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="min-w-0 space-y-6 lg:col-span-5" delay={0.1}>
            <Panel label="Profile record" right="from profile.ts">
              <dl className="divide-y divide-line/50 px-4">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="font-mono text-xs text-mute">{k}</dt>
                    <dd className={`text-right text-sm ${v === "not added yet" ? "font-mono text-xs text-mute/80" : "text-ink"}`}>{v}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
            <Panel label="Assurance ledger" right="nothing assumed">
              <ul className="divide-y divide-line/50 px-4">
                {ledger.map(([k, v]) => (
                  <li key={k} className="flex items-baseline justify-between gap-4 py-2.5">
                    <span className="text-sm text-ink/90">{k}</span>
                    <span className="shrink-0 font-mono text-xs text-mute">{v}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-line/50 px-4 py-3 font-mono text-[11px] leading-relaxed text-mute">{"// updated by hand, only when something here becomes true"}</p>
            </Panel>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
