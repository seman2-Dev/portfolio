import { profile } from "@/data/profile";
import { githubUsername, loadGithub, type GithubData } from "./github";

/** Profile GitHub URL (first configured GitHub social), if any. */
export const githubProfileUrl = profile.socials.find((s) => s.icon === "github" && s.href)?.href;

/** Server-only: the site's GitHub data. Uses GITHUB_TOKEN when set (never exposed to the browser). Safe to call from several views: fetches are cached. */
export function getGithubData(): Promise<GithubData> {
  return loadGithub(githubUsername(githubProfileUrl) ? githubProfileUrl : undefined, { token: process.env.GITHUB_TOKEN });
}
