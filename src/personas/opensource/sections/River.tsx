import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import type { CalendarState, GithubData } from "@/lib/github";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { EmptyState, ForestBackdrop } from "../ui";
import { RIVER, riverPath } from "../viz";

const { w: W, h: H } = RIVER;

function Calendar({ cal }: { cal: Extract<CalendarState, { status: "ok" }> }) {
  const totals = cal.weeks.map((w) => w.reduce((s, d) => s + d.count, 0));
  const { top, bottom, max } = riverPath(totals);
  return (
    <Reveal className="leaf-panel p-4 sm:p-6">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Contribution river: ${cal.total} contributions over ${cal.weeks.length} weeks, busiest week ${max}`}>
        <defs><linearGradient id="riv" x1="0" x2="1"><stop offset="0" stopColor="#19c3b1" stopOpacity="0.85" /><stop offset="0.55" stopColor="#2de2e6" stopOpacity="0.95" /><stop offset="1" stopColor="#8e5bff" stopOpacity="0.8" /></linearGradient></defs>
        <path d={`${top} ${bottom} Z`} fill="url(#riv)" opacity={0.85} />
        <path d={top} fill="none" stroke="#c9fbff" strokeOpacity={0.5} strokeWidth={1.5} />
      </svg>
      <p className="mono-label mt-3">{`${cal.total} contributions · last ${cal.weeks.length} weeks · width of the river = weekly total (max ${max})`}</p>
    </Reveal>
  );
}

export function ContributionRiver({ data }: { data: GithubData }) {
  const cal = data.status === "ok" ? data.calendar : null;
  return (
    <section id="river" aria-labelledby="river-title" className="section-pad relative">
      <ForestBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="river-title" index={sectionNumber(opensource, "river")} eyebrow="Contributions" title="Contribution River" intro="Weeks of public activity flow left to right. The river is only drawn from real contribution data." />
        {cal?.status === "ok" ? <Calendar cal={cal} /> : (
          <>
            <div aria-hidden className="mb-5 h-14 overflow-hidden rounded-2xl border border-line/60">
              <svg viewBox="0 0 1000 56" preserveAspectRatio="none" className="h-full w-full"><path d="M0 28 H1000" stroke="rgb(45 226 230 / 0.35)" strokeDasharray="6 10" strokeWidth={2} /></svg>
            </div>
            <EmptyState title={data.status === "unconfigured" ? "No GitHub profile is connected." : cal?.status === "needs-token" ? "The contribution calendar needs a read-only token." : "The contribution calendar could not be loaded."}>
              {data.status === "unconfigured" && <p>The river is dry because there is no data to flow. Connect a GitHub profile to enable it.</p>}
              {cal?.status === "needs-token" && <p>GitHub only serves the contribution calendar to authenticated requests. Set the optional server-side <code className="font-mono text-ink">GITHUB_TOKEN</code> (read-only, public data). It is never sent to the browser. Until then the river stays dry and no activity numbers are shown.</p>}
              {cal?.status === "error" && <p>{`The request failed (${cal.reason}). No numbers are shown rather than guessed ones.`}</p>}
              {data.status === "error" && <p>GitHub data is unavailable right now, so the river stays dry.</p>}
            </EmptyState>
          </>
        )}
      </div>
    </section>
  );
}
