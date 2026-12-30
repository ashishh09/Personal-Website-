import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, GitFork, Github, RefreshCw, Star } from 'lucide-react';
import { PERSONAL_INFO } from '../data/portfolioData';
import type { GitHubProfile, GitHubRepo } from '../types/portfolio';
import { formatRepoDate } from '../utils/url';

export function GitHubSection() {
  const [status, setStatus] = useState<'loading' | 'live' | 'error'>('loading');
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  const loadGitHub = useCallback(async () => {
    setStatus('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/github');
      const json = (await res.json()) as {
        source?: string;
        profile?: GitHubProfile;
        repos?: GitHubRepo[];
        error?: string;
      };
      if (!res.ok || json.source !== 'live' || !json.profile) {
        throw new Error(json.error || 'GitHub API is currently unavailable.');
      }
      setProfile(json.profile);
      setRepos(Array.isArray(json.repos) ? json.repos : []);
      setStatus('live');
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to load public GitHub repositories right now.'
      );
    }
  }, []);

  useEffect(() => {
    void loadGitHub();
  }, [loadGitHub]);

  return (
    <section
      id="github"
      className="border-b border-[#252B34]/70 bg-[#11151B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-medium text-[#568BFF]">Open Source</p>
            <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.025em] text-[#F5F5F5]">
              Code, Commit, Repeat.
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadGitHub()}
              aria-label="Refresh GitHub repositories"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#151A21] px-3.5 text-xs font-medium text-[#D0D5DD] transition-colors hover:border-[#3A4352] hover:text-[#F5F5F5]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${status === 'loading' ? 'animate-spin' : ''}`}
              />
              <span>Refresh</span>
            </button>
            <a
              href={PERSONAL_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#568BFF] px-4 text-xs font-semibold text-[#0B0D10] transition-colors hover:bg-[#6E9CFF]"
            >
              <Github className="h-3.5 w-3.5" />
              <span>View GitHub Profile</span>
            </a>
          </div>
        </div>

        {/* Live Profile Metadata Strip */}
        {status === 'live' && profile && (
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-[#252B34] py-4 text-xs text-[#9299A3]">
            <span className="font-medium text-[#F5F5F5]">@{profile.login}</span>
            <span aria-hidden="true" className="text-[#252B34]">
              ·
            </span>
            <span className="tabular-nums">
              {profile.public_repos} public {profile.public_repos === 1 ? 'repository' : 'repositories'}
            </span>
            <span aria-hidden="true" className="text-[#252B34]">
              ·
            </span>
            <span className="tabular-nums">
              {profile.followers} {profile.followers === 1 ? 'follower' : 'followers'}
            </span>
            <span aria-hidden="true" className="text-[#252B34]">
              ·
            </span>
            <span className="tabular-nums">{profile.following} following</span>
          </div>
        )}

        {/* Loading State */}
        {status === 'loading' && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-xl border border-[#252B34] bg-[#151A21]"
              />
            ))}
          </div>
        )}

        {/* Honest Error / Rate-Limit Fallback */}
        {status === 'error' && (
          <div className="mt-10 rounded-xl border border-[#252B34] bg-[#151A21] p-7">
            <p className="text-sm font-medium text-[#F5F5F5]">
              Live GitHub feed is currently unavailable
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#9299A3]">{errorMsg}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={PERSONAL_INFO.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#252B34] bg-[#0B0D10] px-4 text-xs font-medium text-[#F5F5F5] hover:border-[#3A4352]"
              >
                <span>Open github.com/{PERSONAL_INFO.githubUsername}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}

        {/* Genuine Live Repositories */}
        {status === 'live' && repos.length === 0 && (
          <div className="mt-10 rounded-xl border border-[#252B34] bg-[#151A21] p-7">
            <p className="text-sm text-[#9299A3]">
              No non-fork public repositories were returned by the GitHub API for{' '}
              <span className="text-[#F5F5F5]">@{PERSONAL_INFO.githubUsername}</span>.
            </p>
          </div>
        )}

        {status === 'live' && repos.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {repos.map((repo, idx) => (
              <motion.a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col justify-between rounded-xl border border-[#252B34] bg-[#151A21] p-5 transition-colors hover:border-[#3A4352]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="truncate text-sm font-semibold text-[#F5F5F5] group-hover:text-[#568BFF]">
                      {repo.name}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#9299A3] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#568BFF]" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#9299A3]">
                    {repo.description || 'No description provided on GitHub.'}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#252B34] pt-3 text-[11px] text-[#9299A3]">
                  <div className="flex items-center gap-3">
                    {repo.language && (
                      <span className="font-medium text-[#D0D5DD]">{repo.language}</span>
                    )}
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Star className="h-3 w-3" />
                      {repo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <GitFork className="h-3 w-3" />
                      {repo.forks_count}
                    </span>
                  </div>
                  <span className="tabular-nums">{formatRepoDate(repo.updated_at)}</span>
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
