import { ExternalLink, Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import type { GithubData, Repo } from "@/lib/github";
import { sectionNumber } from "../../numbering";
import { opensource } from "../config";
import { EmptyState, ForestBackdrop, languageHue } from "../ui";
import { recencyFactor } from "../viz";

const MAX = 24;
function Tree({ repo, x, now }: { repo: Repo; x: number; now: number }) {
  const hue = languageHue(repo.language), h = 70 + 110 * recencyFactor(repo.pushedAt, now), w = 26 + Math.min(14, Math.log2(repo.stars + 1) * 4);
  const label = `${repo.name}${repo.language ? `, ${repo.language}` : ""}, ${repo.stars} stars${repo.pushedAt ? `, last pushed ${repo.pushedAt.slice(0, 10)}` : ""}`;
  return (
    <a href={repo.url} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`} className="group">
      <g transform={`translate(${x} 200)`} className="origin-bottom transition-transform duration-300 group-hover:scale-105 group-focus-visible:scale-105">
        <rect x={-3} y={-22} width={6} height={22} rx={2} fill="#2a1f1a" />
        <path d={`M0 ${-h} L${w} ${-26} L${-w} ${-26} Z`} fill={`hsl(${hue} 55% 22%)`} />
        <path d={`M0 ${-h} L${w * 0.75} ${-h * 0.5} L${-w * 0.75} ${-h * 0.5} Z`} fill={`hsl(${hue} 65% 34%)`} />
        <circle cx={0} cy={-h - 3} r={3.2} fill={`hsl(${hue} 90% 70%)`} />
      </g>
    </a>
  );
}

export function RepositoryGrove({ data }: { data: GithubData }) {
  const repos = data.status === "ok" ? data.repos.slice(0, MAX) : [];
  const now = data.status === "ok" ? Date.parse(data.fetchedAt) : 0, step = 58, width = Math.max(1, repos.length) * step + 40;
  return (
    <section id="grove" aria-labelledby="grove-title" className="section-pad relative">
      <ForestBackdrop tone="violet" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading id="grove-title" index={sectionNumber(opensource, "grove")} eyebrow="Repositories" title="Repository Grove" intro="Each tree is one public repository. Colour is the primary language and height is how recently it was pushed. Forks and archived repositories are left out." />
        {data.status === "unconfigured" && (
          <EmptyState title="No GitHub profile is connected.">
            <p>There is nothing real to plant yet, so the grove is an empty clearing. It fills from public repository data once a GitHub profile URL is set in the profile configuration.</p>
          </EmptyState>
        )}
        {data.status === "error" && (
          <EmptyState title="GitHub data could not be loaded.">
            <p>{`The profile “${data.username}” is configured, but the request failed (${data.reason}). No numbers are shown rather than guessed ones. The page retries on its next regeneration.`}</p>
          </EmptyState>
        )}
        {data.status === "ok" && repos.length === 0 && (
          <EmptyState title="No public repositories to show."><p>{`The profile “${data.username}” has no public, non-fork, non-archived repositories yet.`}</p></EmptyState>
        )}
        {repos.length > 0 && data.status === "ok" && (
          <Reveal>
            <div className="leaf-panel p-4 sm:p-6">
              <div className="overflow-x-auto pb-2" tabIndex={0} role="group" aria-label="Repository trees, scrollable">
                <svg viewBox={`0 0 ${width} 210`} width={width} height={210} className="max-w-none" role="img" aria-label={`${repos.length} repositories drawn as trees`}>
                  <path d={`M0 200 H${width}`} stroke="rgb(45 226 230 / 0.25)" strokeWidth={1.5} />
                  {repos.map((r, i) => <Tree key={r.name} repo={r} x={40 + i * step} now={now} />)}
                </svg>
              </div>
              <p className="mono-label mt-3">{`${data.repos.length} public repositories · data from GitHub, refreshed at most hourly`}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {repos.map((r) => (
                  <li key={r.name} className="rounded-xl border border-line/70 bg-bg/40 p-4">
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-ink hover:text-accent">
                      {r.name} <ExternalLink className="h-3.5 w-3.5" aria-hidden /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    {r.description && <p className="mt-1.5 text-sm text-mute">{r.description}</p>}
                    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-mute">
                      {r.language && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="h-2 w-2 rounded-full" style={{ background: `hsl(${languageHue(r.language)} 70% 55%)` }} />{r.language}</span>}
                      <span className="inline-flex items-center gap-1"><Star className="h-3 w-3" aria-hidden />{r.stars}<span className="sr-only"> stars</span></span>
                      {r.pushedAt && <span>pushed {r.pushedAt.slice(0, 10)}</span>}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
