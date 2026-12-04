/**
 * Server-side GitHub data. Never imported by client components; the optional GITHUB_TOKEN stays on the server.
 * Nothing is invented: every failure or missing configuration becomes an explicit status the UI labels honestly.
 */
export interface Repo { name: string; url: string; description: string | null; language: string | null; stars: number; forks: number; pushedAt: string | null; topics: string[] }
export interface CalendarDay { date: string; count: number }
export type CalendarState = { status: "ok"; weeks: CalendarDay[][]; total: number } | { status: "needs-token" } | { status: "error"; reason: string };
export type GithubData =
  | { status: "unconfigured" }
  | { status: "error"; username: string; reason: string }
  | { status: "ok"; username: string; repos: Repo[]; languages: { name: string; count: number }[]; fetchedAt: string; calendar: CalendarState };

const USER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const API = "https://api.github.com";

/** Extracts a username from a profile URL such as https://github.com/octocat. Returns null for anything else. */
export function githubUsername(href?: string): string | null {
  if (!href) return null;
  let u: URL; try { u = new URL(href); } catch { return null; }
  if (u.protocol !== "https:" || u.hostname !== "github.com" || u.username || u.password) return null;
  const seg = u.pathname.split("/").filter(Boolean);
  return seg.length === 1 && USER_RE.test(seg[0]) ? seg[0] : null;
}

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.slice(0, max) : null);
const int = (v: unknown) => (Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : 0);

/** Defensive parse of the REST repo list. Forks and archived repositories are excluded. */
export function parseRepos(json: unknown): Repo[] {
  if (!Array.isArray(json)) throw new Error("repo list is not an array");
  const out: Repo[] = [];
  for (const r of json) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const name = str(o.name, 100), url = str(o.html_url, 300);
    if (!name || !url || !url.startsWith("https://github.com/") || o.fork === true || o.archived === true || o.private === true) continue;
    out.push({ name, url, description: str(o.description), language: str(o.language, 40), stars: int(o.stargazers_count), forks: int(o.forks_count), pushedAt: str(o.pushed_at, 40), topics: Array.isArray(o.topics) ? o.topics.filter((t): t is string => typeof t === "string").slice(0, 8) : [] });
  }
  return out;
}

export function languageCounts(repos: Repo[]) {
  const m = new Map<string, number>();
  for (const r of repos) if (r.language) m.set(r.language, (m.get(r.language) ?? 0) + 1);
  return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Defensive parse of the GraphQL contribution calendar. */
export function parseCalendar(json: unknown): CalendarState {
  const cal = (json as { data?: { user?: { contributionsCollection?: { contributionCalendar?: { totalContributions?: unknown; weeks?: unknown } } } } })?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal || !Array.isArray(cal.weeks)) return { status: "error", reason: "unexpected calendar shape" };
  const weeks: CalendarDay[][] = [];
  for (const w of cal.weeks.slice(0, 60)) {
    const days = (w as { contributionDays?: unknown })?.contributionDays;
    if (!Array.isArray(days)) return { status: "error", reason: "unexpected week shape" };
    weeks.push(days.slice(0, 7).map((d) => ({ date: str((d as { date?: unknown })?.date, 10) ?? "", count: int((d as { contributionCount?: unknown })?.contributionCount) })));
  }
  return { status: "ok", weeks, total: int(cal.totalContributions) };
}

type Fetcher = typeof fetch;
const hdr = (token?: string): HeadersInit => ({ Accept: "application/vnd.github+json", "User-Agent": "nexora-portfolio", "X-GitHub-Api-Version": "2022-11-28", ...(token ? { Authorization: `Bearer ${token}` } : {}) });

export async function loadGithub(href: string | undefined, opts: { token?: string; fetcher?: Fetcher; revalidate?: number } = {}): Promise<GithubData> {
  const username = githubUsername(href);
  if (!username) return { status: "unconfigured" };
  const f = opts.fetcher ?? fetch, next = { revalidate: opts.revalidate ?? 3600 };
  try {
    const r = await f(`${API}/users/${username}/repos?per_page=100&sort=pushed&type=owner`, { headers: hdr(opts.token), signal: AbortSignal.timeout(8000), redirect: "error", next } as RequestInit);
    if (!r.ok) return { status: "error", username, reason: `GitHub responded HTTP ${r.status}` };
    const repos = parseRepos(await r.json());
    let calendar: CalendarState = { status: "needs-token" };
    if (opts.token) {
      try {
        const q = { query: "query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}", variables: { u: username } };
        const c = await f(`${API}/graphql`, { method: "POST", headers: { ...hdr(opts.token), "Content-Type": "application/json" }, body: JSON.stringify(q), signal: AbortSignal.timeout(8000), redirect: "error", next } as RequestInit);
        calendar = c.ok ? parseCalendar(await c.json()) : { status: "error", reason: `GraphQL HTTP ${c.status}` };
      } catch (e) { calendar = { status: "error", reason: e instanceof Error ? e.message.slice(0, 120) : "request failed" }; }
    }
    return { status: "ok", username, repos, languages: languageCounts(repos), fetchedAt: new Date().toISOString(), calendar };
  } catch (e) {
    return { status: "error", username, reason: e instanceof Error ? e.message.slice(0, 120) : "request failed" };
  }
}
