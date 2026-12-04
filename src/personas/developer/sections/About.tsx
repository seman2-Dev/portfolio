import { profile } from "@/data/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { DevBackdrop, Window } from "../ui";

/** Only provided fields are listed in the manifest; the rest are named honestly as "not set". */
function manifest() {
  const rows: [string, string][] = [
    ["name", profile.name], ["role", "Full-Stack Developer"], ["status", profile.status], ["focus", profile.focus],
  ];
  const unset: string[] = [];
  if (profile.location) rows.push(["location", profile.location]); else unset.push("location");
  if (profile.email) rows.push(["email", profile.email]); else unset.push("email");
  if (profile.cvUrl) rows.push(["cv", profile.cvUrl]); else unset.push("cv");
  return { rows, unset };
}

export function DeveloperAbout() {
  const { rows, unset } = manifest();
  const edu = profile.education;
  const focus = profile.identities.filter((i) => i.key !== "security");
  return (
    <section id="about" aria-labelledby="about-title" className="section-pad relative">
      <DevBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="about-title" index="01" eyebrow="About" title="README.md" intro="Who I am and how I work, written like the first file you open in a repository." />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:col-span-7">
            <Window title="README.md" right={<span className="font-mono text-[11px] text-mute">preview</span>} bodyClassName="p-6 sm:p-8">
              <article className="max-w-prose">
                <h3 className="font-display text-2xl font-bold sm:text-3xl"><span aria-hidden className="mr-2 text-accent">#</span>{profile.about.headline}</h3>
                <p className="mt-4 text-base leading-relaxed text-ink/90">{profile.about.lead}</p>
                {profile.about.paragraphs.map((p) => (<p key={p} className="mt-4 leading-relaxed text-mute">{p}</p>))}

                <h4 className="mt-8 font-display text-lg font-semibold"><span aria-hidden className="mr-2 text-accent">##</span>Focus</h4>
                <ul className="mt-3 space-y-3">
                  {focus.map((f) => (
                    <li key={f.key} className="flex gap-3 text-sm leading-relaxed">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                      <span><strong className="font-semibold text-ink">{f.title}.</strong> <span className="text-mute">{f.text}</span></span>
                    </li>
                  ))}
                </ul>

                <h4 className="mt-8 font-display text-lg font-semibold"><span aria-hidden className="mr-2 text-accent">##</span>Education</h4>
                <ul className="mt-3 space-y-2 text-sm">
                  {edu.map((e) => (
                    <li key={e.program} className="text-ink/90">
                      {e.program}
                      {e.institution && <span className="text-mute"> · {e.institution}</span>}
                      {e.period && <span className="text-mute"> · {e.period}</span>}
                      {!e.institution && !e.period && <span className="block font-mono text-xs text-mute">{"// institution and dates not added yet"}</span>}
                    </li>
                  ))}
                </ul>
              </article>
            </Window>
          </Reveal>

          <Reveal className="min-w-0 lg:col-span-5" delay={0.1}>
            <Window title="developer.config.json" right={<span className="font-mono text-[11px] text-accent">from profile.ts</span>} bodyClassName="p-5 font-mono text-[13px] leading-7">
              <p className="text-mute">{"{"}</p>
              <dl>
                {rows.map(([k, v], i) => (
                  <div key={k} className="flex flex-wrap gap-x-2 pl-5">
                    <dt className="text-cyan">&quot;{k}&quot;<span className="text-mute">:</span></dt>
                    <dd className="min-w-0 break-words text-ink/90">&quot;{v}&quot;{i < rows.length - 1 && <span className="text-mute">,</span>}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-mute">{"}"}</p>
              {unset.length > 0 && (
                <p className="mt-4 border-t border-line/70 pt-3 text-xs leading-relaxed text-mute">{`// not set yet: ${unset.join(", ")}. Hidden from the site until added.`}</p>
              )}
            </Window>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
