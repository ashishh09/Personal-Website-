interface VercelRequestLike {
  method?: string;
}

interface VercelResponseLike {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => VercelResponseLike;
  json: (body: unknown) => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const username = 'ashishh09';

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'ashish-bhoite-portfolio',
    };

    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, { headers }),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=12`, {
        headers,
      }),
    ]);

    if (!profileRes.ok || !reposRes.ok) {
      const status = profileRes.ok ? reposRes.status : profileRes.status;
      res.status(status === 404 ? 404 : 502).json({
        source: 'unavailable',
        error:
          status === 403
            ? 'GitHub API rate limit reached. You can view repositories directly on GitHub.'
            : `GitHub API returned status ${status}.`,
      });
      return;
    }

    const rawProfile = (await profileRes.json()) as Record<string, unknown>;
    const rawRepos = (await reposRes.json()) as Array<Record<string, unknown>>;

    const profile = {
      login: rawProfile.login,
      name: rawProfile.name,
      avatar_url: rawProfile.avatar_url,
      html_url: rawProfile.html_url,
      bio: rawProfile.bio,
      public_repos: rawProfile.public_repos,
      followers: rawProfile.followers,
      following: rawProfile.following,
    };

    const repos = Array.isArray(rawRepos)
      ? rawRepos
          .filter((repo) => !repo.fork)
          .slice(0, 9)
          .map((repo) => ({
            id: repo.id,
            name: repo.name,
            html_url: repo.html_url,
            description: repo.description,
            language: repo.language,
            stargazers_count: repo.stargazers_count,
            forks_count: repo.forks_count,
            updated_at: repo.updated_at,
            homepage: repo.homepage,
          }))
      : [];

    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=300');
    res.status(200).json({
      source: 'live',
      profile,
      repos,
    });
  } catch (err) {
    console.error('GitHub API fetch failed:', err);
    res.status(502).json({
      source: 'unavailable',
      error: 'Could not reach GitHub API from this environment. View repositories directly on GitHub.',
    });
  }
}
