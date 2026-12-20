export type LatestCommit = {
  sha: string;
  message?: string | null;
  url?: string | null;
  repo?: string | null;
  author_name?: string | null;
  author_login?: string | null;
  author_avatar?: string | null;
  date?: string | null;
  filesChanged?: number | undefined;
  additions?: number | undefined;
  deletions?: number | undefined;
};

const USER = "brignano";

/**
 * Headers for GitHub's REST API. Without a token, GitHub allows 60 requests an
 * hour per IP, and Vercel's functions share their IPs, so the anonymous call
 * quietly failed on the live site and the "Last commit" row never showed.
 * `GITHUB_TOKEN` (any token that can read public data) lifts that to 5,000.
 */
export function githubHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "brignano.io-coding",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function getJson(path: string) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: githubHeaders(),
    next: { revalidate: 60 * 10 },
  });
  if (!res.ok) {
    // Logged so the cause reaches the build and runtime logs instead of the
    // row just disappearing.
    console.error(`[coding] GitHub ${path} answered ${res.status}`);
    return null;
  }
  return res.json();
}

/** The newest push in the public activity feed. */
async function fromEvents(): Promise<LatestCommit | null> {
  const events = await getJson(`/users/${USER}/events/public?per_page=100`);
  if (!Array.isArray(events)) return null;
  for (const ev of events) {
    if (ev.type !== "PushEvent" || !ev.payload) continue;
    const repo = ev.repo?.name;
    // GitHub dropped the commit list from push events in 2025; `head` stays.
    const commits = ev.payload.commits;
    const c = (commits && commits[commits.length - 1]) || null;
    const head = ev.payload.head || c?.sha || null;
    if (head && repo) {
      return {
        sha: head,
        message: c?.message || "",
        url: `https://github.com/${repo}/commit/${head}`,
        repo,
        author_login: ev.actor?.login || null,
        date: ev.created_at || null,
      };
    }
  }
  return null;
}

/**
 * Fallback when the feed has no push in it (merges and bot pushes don't
 * always show there): the newest commit on the most recently pushed public
 * repository.
 */
async function fromRepos(): Promise<LatestCommit | null> {
  const repos = await getJson(
    `/users/${USER}/repos?sort=pushed&per_page=10&type=owner`
  );
  if (!Array.isArray(repos)) return null;
  const repo = repos.find((r) => !r.fork && !r.private && !r.archived);
  if (!repo) return null;
  const commits = await getJson(`/repos/${repo.full_name}/commits?per_page=1`);
  const c = Array.isArray(commits) ? commits[0] : null;
  if (!c?.sha) return null;
  return {
    sha: c.sha,
    message: c.commit?.message || "",
    url: c.html_url || `https://github.com/${repo.full_name}/commit/${c.sha}`,
    repo: repo.full_name,
    author_login: c.author?.login || null,
    date: c.commit?.author?.date || null,
  };
}

export async function fetchLatestPublicCommit(): Promise<LatestCommit | null> {
  try {
    return (await fromEvents()) ?? (await fromRepos());
  } catch (e) {
    console.error("[coding] latest commit failed:", e);
    return null;
  }
}

/** Full details for one commit: its message, line counts and file count. */
export async function fetchCommitDetails(repo: string, sha: string) {
  try {
    return await getJson(`/repos/${repo}/commits/${sha}`);
  } catch {
    return null;
  }
}
