import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Lightweight in-memory cache for GitHub API responses to respect rate limits
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
let githubProfileCache: CacheEntry<unknown> | null = null;
let githubReposCache: CacheEntry<unknown> | null = null;

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Health / config check for contact form (never exposes secrets)
  app.get('/api/contact/status', (_req: Request, res: Response) => {
    const configured = Boolean(
      process.env.RESEND_API_KEY &&
        process.env.RESEND_API_KEY !== 're_your_api_key' &&
        process.env.CONTACT_TO_EMAIL
    );
    res.json({
      configured,
      provider: configured ? 'Resend' : null,
    });
  });

  // Real contact email submission endpoint (never fakes success when unconfigured)
  app.post('/api/contact', async (req: Request, res: Response) => {
    const { name, email, subject, message } = req.body ?? {};

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
    const cleanMessage = typeof message === 'string' ? message.trim() : '';

    if (!cleanName || cleanName.length < 2 || cleanName.length > 120) {
      res.status(400).json({ error: 'Please enter a valid full name (2–120 characters).' });
      return;
    }
    if (!cleanEmail || !isValidEmail(cleanEmail) || cleanEmail.length > 200) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!cleanSubject || cleanSubject.length < 2 || cleanSubject.length > 200) {
      res.status(400).json({ error: 'Please enter a subject (2–200 characters).' });
      return;
    }
    if (!cleanMessage || cleanMessage.length < 10 || cleanMessage.length > 4000) {
      res.status(400).json({ error: 'Please enter a message (10–4000 characters).' });
      return;
    }

    const apiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'ashishbhoite7@gmail.com';
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

    if (!apiKey || apiKey === 're_your_api_key') {
      res.status(503).json({
        configured: false,
        error:
          'Direct email delivery is not configured on this server yet. Please send your message using your email client below, or configure RESEND_API_KEY in the server environment.',
      });
      return;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: cleanEmail,
          subject: `[Portfolio] ${cleanSubject}`,
          text: `Name: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}`,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Resend API error:', response.status, errorText);
        res.status(502).json({
          configured: true,
          error: 'Email service rejected the request. Please verify your Resend domain and API key.',
        });
        return;
      }

      const data = (await response.json()) as { id?: string };
      res.status(200).json({ ok: true, id: data.id ?? null });
    } catch (err) {
      console.error('Contact send failed:', err);
      res.status(502).json({
        configured: true,
        error: 'Unable to reach the email delivery service right now. Please try again later.',
      });
    }
  });

  // Live GitHub API proxy (strictly genuine responses, no fabricated fallbacks)
  app.get('/api/github', async (_req: Request, res: Response) => {
    const username = 'ashishh09';
    const now = Date.now();

    if (
      githubProfileCache &&
      githubReposCache &&
      now - githubProfileCache.timestamp < CACHE_TTL_MS &&
      now - githubReposCache.timestamp < CACHE_TTL_MS
    ) {
      res.json({
        source: 'live',
        profile: githubProfileCache.data,
        repos: githubReposCache.data,
      });
      return;
    }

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

      githubProfileCache = { data: profile, timestamp: now };
      githubReposCache = { data: repos, timestamp: now };

      res.json({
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
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
