import { ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import type { CalendarDay, GithubData } from "@/lib/github";
import { githubUrl } from "../content";
import { DevBackdrop, Window } from "../ui";

/** 53 weeks × 7 days of empty cells: shows where the calendar will go, with no data implied. */
const WEEKS = Array.from({ length: 53 }, (_, w) => w);
const DAYS = [0, 1, 2, 3, 4, 5, 6];

/** 0..4 intensity from a day count relative to the busiest day. Pure and labelled in the legend. */
function level(count: number, max: number) { return count <= 0 ? 0 : Math.min(4, Math.ceil((count / Math.max(1, max)) * 4)); }
const LEVEL = ["bg-surface/40 border border-line/60", "bg-accent/20", "bg-accent/40", "bg-accent/65", "bg-accent"] as const;

function LiveActivity({ data }: { data: Extract<GithubData, { status: "ok" }> }) {
  const top = data.repos.slice(0, 6), cal = data.calendar.status === "ok" ? data.calendar : null;
  const max = cal ? Math.max(0, ...cal.weeks.flat().map((d: CalendarDay) => d.count)) : 0, langMax = Math.max(1, ...data.languages.map((l) => l.count));
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-6">
        <p className="mono-label mb-3">{`Public repositories · ${data.repos.length}`}</p>
        {top.length === 0 ? <p className="text-sm text-mute">No public, non-fork repositories yet.</p> : (
          <ul className="space-y-2">{top.map((r) => (
            <li key={r.name} className="rounded-lg border border-line/70 bg-bg/40 px-4 py-3">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold hover:text-accent">{r.name}<ExternalLink className="h-3.5 w-3.5" aria-hidden /><span className="sr-only"> (opens in a new tab)</span></a>
              {r.description && <p className="mt-1 text-sm text-mute">{r.description}</p>}
              <p className="mt-1.5 font-mono text-[11px] text-mute">{[r.language, `${r.stars} stars`, r.pushedAt ? `pushed ${r.pushedAt.slice(0, 10)}` : null].filter(Boolean).join(" · ")}</p>
            </li>))}
          </ul>)}
        {data.languages.length > 0 && (
          <div className="mt-6"><p className="mono-label mb-2">Primary languages</p>
            <ul className="space-y-1.5">{data.languages.slice(0, 6).map((l) => <li key={l.name} className="flex items-center gap-3 font-mono text-xs text-mute"><span className="w-24 shrink-0 truncate">{l.name}</span><span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-line/60"><span className="block h-full bg-accent" style={{ width: `${(l.count / langMax) * 100}%` }} /></span><span>{l.count}</span></li>)}</ul>
          </div>)}
      </div>
      <div className="min-w-0 lg:col-span-6">
        {cal ? (
          <>
            <p className="mono-label mb-3">{`Contribution calendar · ${cal.total} in the last ${cal.weeks.length} weeks`}</p>
            <div role="img" aria-label={`Contribution calendar: ${cal.total} contributions over ${cal.weeks.length} weeks, busiest day ${max}`} className="overflow-hidden rounded-lg border border-line/70 bg-bg/40 p-3">
              <div className="flex justify-between gap-[3px]">{cal.weeks.map((w, wi) => <div key={wi} className="flex flex-1 flex-col gap-[3px]">{w.map((d, di) => <span key={di} title={`${d.date}: ${d.count}`} className={`aspect-square w-full rounded-[2px] ${LEVEL[level(d.count, max)]}`} />)}</div>)}</div>
            </div>
            <p className="mt-3 font-mono text-[11px] text-mute">Darker = more contributions that day, relative to the busiest day. Source: GitHub, refreshed at most hourly.</p>
          </>
        ) : (
          <p className="rounded-lg border border-dashed border-line/80 p-4 font-mono text-xs leading-relaxed text-mute">{data.calendar.status === "needs-token" ? "The contribution calendar needs a read-only server-side GITHUB_TOKEN. It is not set, so no calendar is shown." : "The contribution calendar could not be loaded, so none is shown."}</p>
        )}
      </div>
    </div>
  );
}

export function GithubActivity({ data }: { data: GithubData }) {
  return (
    <section id="github" aria-labelledby="github-title" className="section-pad relative">
      <DevBackdrop />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="github-title" index="06" eyebrow="GitHub activity" title="Development Activity" intro="Public repositories and contributions appear here when a GitHub profile is connected. Nothing on this panel is simulated." />
        <Reveal>
          <Window title="github / activity" right={<span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-mute">{data.status === "ok" ? `live · ${data.username}` : data.status === "error" ? "load failed" : "no data connected"}</span>} bodyClassName="p-5 sm:p-8">
            {data.status === "ok" ? <LiveActivity data={data} /> : <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-bg/50"><GithubIcon className="h-6 w-6 text-mute" /></span>
                <h3 className="mt-5 font-display text-xl font-semibold">{data.status === "error" ? "GitHub data could not be loaded." : "GitHub is not connected yet."}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mute">
                  {data.status === "error"
                    ? `A profile is configured, but the request failed (${data.reason}). No numbers are shown rather than guessed ones.`
                    : "No GitHub profile is configured, so there is nothing real to display. I won't fill this space with placeholder numbers."}
                </p>
                {githubUrl && (
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-ink transition hover:border-accent/60 hover:text-accent">
                    View GitHub profile <ExternalLink className="h-4 w-4" aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                <ul className="mt-6 space-y-2 font-mono text-xs text-mute">
                  {["Public repositories", "Languages used", "Recent public activity", "Contribution calendar"].map((x) => (
                    <li key={x} className="flex items-center gap-2"><span aria-hidden className="h-1.5 w-1.5 rounded-full border border-line" />{x}<span className="ml-auto text-mute/70">not loaded</span></li>
                  ))}
                </ul>
              </div>

              <div className="min-w-0 lg:col-span-7">
                <p className="mono-label mb-3">Contribution calendar · empty</p>
                <div aria-hidden className="overflow-hidden rounded-lg border border-line/70 bg-bg/40 p-3">
                  <div className="flex justify-between gap-[3px]">
                    {WEEKS.map((w) => (
                      <div key={w} className="flex flex-1 flex-col gap-[3px]">
                        {DAYS.map((d) => (<span key={d} className="aspect-square w-full rounded-[2px] border border-line/60 bg-surface/40" />))}
                      </div>
                    ))}
                  </div>
                </div>
                <p className="mt-3 font-mono text-[11px] leading-relaxed text-mute">
                  Every cell is intentionally blank. Real contribution data requires a connected profile, and is never invented.
                </p>
              </div>
            </div>}
          </Window>
        </Reveal>
      </div>
    </section>
  );
}
