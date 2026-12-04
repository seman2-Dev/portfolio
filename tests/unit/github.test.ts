import test from "node:test"; import assert from "node:assert/strict";
import { githubUsername, parseRepos, parseCalendar, loadGithub, languageCounts } from "../../src/lib/github.ts";

test("githubUsername accepts only https://github.com/<user>", () => {
  assert.equal(githubUsername("https://github.com/octocat"), "octocat");
  assert.equal(githubUsername("https://github.com/octocat/"), "octocat");
  for (const bad of [undefined, "", "http://github.com/octocat", "https://evil.com/octocat", "https://github.com.evil.com/octocat", "https://user:pw@github.com/octocat", "https://github.com/octocat/repo", "https://github.com/-bad", "https://github.com/a_b", "not a url"]) assert.equal(githubUsername(bad), null, String(bad));
});
test("parseRepos drops forks, archived, private and non-github URLs and clamps values", () => {
  const r = parseRepos([
    { name: "a", html_url: "https://github.com/u/a", language: "TypeScript", stargazers_count: 3, fork: false },
    { name: "f", html_url: "https://github.com/u/f", fork: true }, { name: "z", html_url: "https://github.com/u/z", archived: true },
    { name: "p", html_url: "https://github.com/u/p", private: true }, { name: "x", html_url: "https://evil.example/x" },
    { name: "n", html_url: "https://github.com/u/n", stargazers_count: -5, forks_count: "9", topics: ["ok", 5] }, null, 7,
  ]);
  assert.deepEqual(r.map((x) => x.name), ["a", "n"]); assert.equal(r[1].stars, 0); assert.equal(r[1].forks, 0); assert.deepEqual(r[1].topics, ["ok"]);
  assert.throws(() => parseRepos({ message: "x" }));
});
test("languageCounts is deterministic", () => assert.deepEqual(languageCounts([{ language: "B" }, { language: "A" }, { language: "B" }, { language: null }] as never), [{ name: "B", count: 2 }, { name: "A", count: 1 }]));
test("parseCalendar validates shape", () => {
  const ok = parseCalendar({ data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 5, weeks: [{ contributionDays: [{ date: "2026-01-01", contributionCount: 2 }, { date: "2026-01-02", contributionCount: -1 }] }] } } } } });
  assert.equal(ok.status, "ok"); if (ok.status === "ok") { assert.equal(ok.total, 5); assert.equal(ok.weeks[0][1].count, 0); }
  assert.equal(parseCalendar({}).status, "error"); assert.equal(parseCalendar({ data: { user: null } }).status, "error");
});
test("loadGithub: unconfigured makes NO request", async () => {
  let calls = 0; const r = await loadGithub(undefined, { fetcher: (async () => { calls++; return new Response("[]"); }) as never });
  assert.equal(r.status, "unconfigured"); assert.equal(calls, 0);
});
test("loadGithub: ok path, token only on the Authorization header, calendar needs-token without a token", async () => {
  const seen: { url: string; auth?: string }[] = [];
  const fetcher = (async (u: string, init: { headers: Record<string, string> }) => { seen.push({ url: u, auth: init.headers.Authorization }); return new Response(JSON.stringify([{ name: "a", html_url: "https://github.com/u/a", language: "Go" }])); }) as never;
  const r = await loadGithub("https://github.com/u", { fetcher });
  assert.equal(r.status, "ok"); if (r.status === "ok") { assert.equal(r.calendar.status, "needs-token"); assert.equal(r.repos.length, 1); }
  assert.equal(seen.length, 1); assert.equal(seen[0].auth, undefined); assert.ok(seen[0].url.startsWith("https://api.github.com/users/u/repos"));
});
test("loadGithub: HTTP error, malformed JSON and thrown fetch become labelled errors, never data", async () => {
  assert.equal((await loadGithub("https://github.com/u", { fetcher: (async () => new Response("no", { status: 403 })) as never })).status, "error");
  assert.equal((await loadGithub("https://github.com/u", { fetcher: (async () => new Response("{\"x\":1}")) as never })).status, "error");
  assert.equal((await loadGithub("https://github.com/u", { fetcher: (async () => { throw new Error("boom"); }) as never })).status, "error");
});
test("loadGithub: with a token the GraphQL calendar is requested; a calendar failure keeps repos", async () => {
  let n = 0; const fetcher = (async (u: string) => { n++; return u.includes("graphql") ? new Response("{}", { status: 502 }) : new Response("[]"); }) as never;
  const r = await loadGithub("https://github.com/u", { token: "t", fetcher });
  assert.equal(r.status, "ok"); if (r.status === "ok") assert.equal(r.calendar.status, "error"); assert.equal(n, 2);
});
