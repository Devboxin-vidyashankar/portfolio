import type { Env } from "../config/env.js";

interface Repo { name: string; description: string | null; language: string | null; url: string; updatedAt: string | null }
export interface GithubPayload { repos: Repo[]; contributions: { total: number; weeks: number[][] } | null }
export interface GithubService { get(): Promise<GithubPayload | null> }

const HOUR = 3_600_000;

/** Public data only, cached for an hour. The optional token stays on the server. */
export function createGithub(env: Env, fetcher: typeof fetch = fetch): GithubService | null {
  const user = env.GITHUB_USERNAME;
  if (!user) return null;
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-server", ...(env.GITHUB_TOKEN ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}) };
  let cache: { at: number; data: GithubPayload | null } | null = null;
  let pending: Promise<GithubPayload | null> | null = null;

  const repos = async (): Promise<Repo[]> => {
    const res = await fetcher(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=pushed&per_page=30`, { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
    const list = (await res.json()) as { name: string; description: string | null; language: string | null; html_url: string; pushed_at: string | null; fork: boolean; private: boolean; archived: boolean }[];
    return list.filter((r) => !r.fork && !r.private && !r.archived).slice(0, 6).map((r) => ({ name: r.name, description: r.description, language: r.language, url: r.html_url, updatedAt: r.pushed_at }));
  };
  const contributions = async (): Promise<GithubPayload["contributions"]> => {
    if (!env.GITHUB_TOKEN) return null;
    const query = "query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}";
    const res = await fetcher("https://api.github.com/graphql", { method: "POST", headers, body: JSON.stringify({ query, variables: { u: user } }), signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: { user?: { contributionsCollection: { contributionCalendar: { totalContributions: number; weeks: { contributionDays: { contributionCount: number }[] }[] } } } } };
    const cal = body.data?.user?.contributionsCollection.contributionCalendar;
    return cal ? { total: cal.totalContributions, weeks: cal.weeks.map((w) => w.contributionDays.map((d) => d.contributionCount)) } : null;
  };

  return {
    get() {
      if (cache && Date.now() - cache.at < HOUR) return Promise.resolve(cache.data);
      pending ??= (async () => {
        try {
          const [r, c] = await Promise.all([repos(), contributions().catch(() => null)]);
          cache = { at: Date.now(), data: { repos: r, contributions: c } };
        } catch {
          // Keep old data if there is any, and wait five minutes before asking again.
          cache = { at: Date.now() - HOUR + 300_000, data: cache?.data ?? null };
        } finally { pending = null; }
        return cache!.data;
      })();
      return pending;
    },
  };
}
