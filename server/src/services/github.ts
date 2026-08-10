import { getOctokit } from '../lib/octokit';
import { cached } from '../lib/cache';
import languageColors from '../lib/language-colors.json' with { type: 'json' };

function staleness(updatedAt: string): 'fresh' | 'aging' | 'stale' {
  const days = (Date.now() - new Date(updatedAt).getTime()) / (1000 * 60 * 60 * 24);
  if (days < 2) return 'fresh';
  if (days < 7) return 'aging';
  return 'stale';
}

// Shared CI fetcher — used by both getCIStatuses and getFocusData
async function fetchCIStatuses(userId: string) {
  const octokit = await getOctokit(userId);

  const { data: repos } = await octokit.rest.repos.listForAuthenticatedUser({
    sort: 'pushed',
    per_page: 10,
    affiliation: 'owner,collaborator,organization_member'
  });

  const statuses = await Promise.all(
    repos.map(async (repo) => {
      try {
        const { data: runs } = await octokit.rest.actions.listWorkflowRunsForRepo({
          owner: repo.owner.login,
          repo: repo.name,
          per_page: 5
        });
        const recentRuns = runs.workflow_runs.slice(0, 5).map(r => ({
          conclusion: r.conclusion ?? 'pending',
          id: r.id,
        }));
        return {
          repo: repo.full_name,
          repoUrl: repo.html_url,
          status: runs.workflow_runs[0]?.conclusion ?? 'no runs',
          runUrl: runs.workflow_runs[0]?.html_url ?? null,
          branch: runs.workflow_runs[0]?.head_branch ?? null,
          updatedAt: runs.workflow_runs[0]?.updated_at ?? null,
          recentRuns,
        };
      } catch {
        return null;
      }
    })
  );

  return statuses.filter(Boolean);
}

export async function getOpenPRs(userId: string, username: string) {
  return cached(`prs:${userId}`, async () => {
    const octokit = await getOctokit(userId);

    const [authored, reviewRequested] = await Promise.all([
      octokit.rest.search.issuesAndPullRequests({
        q: `is:pr is:open author:${username}`,
        per_page: 20,
        sort: 'updated'
      }),
      octokit.rest.search.issuesAndPullRequests({
        q: `is:pr is:open review-requested:${username}`,
        per_page: 20,
        sort: 'updated'
      })
    ]);

    const addStaleness = (items: any[]) =>
      items.map(item => ({ ...item, staleness: staleness(item.updated_at) }));

    return {
      authored: addStaleness(authored.data.items),
      reviewRequested: addStaleness(reviewRequested.data.items)
    };
  });
}

export async function getAssignedIssues(userId: string) {
  return cached(`issues:${userId}`, async () => {
    const octokit = await getOctokit(userId);

    const { data } = await octokit.rest.issues.listForAuthenticatedUser({
      filter: 'assigned',
      state: 'open',
      sort: 'updated',
      per_page: 30
    });

    return data.filter(item => !item.pull_request);
  });
}

export async function getCIStatuses(userId: string) {
  return cached(`ci:${userId}`, () => fetchCIStatuses(userId));
}

export async function getRepoStats(userId: string) {
  return cached(`repos:${userId}`, async () => {
    const octokit = await getOctokit(userId);

    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'pushed',
      per_page: 100,
      affiliation: 'owner,collaborator,organization_member'
    });

    return data.map(repo => ({
      name: repo.full_name,
      url: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language,
      pushedAt: repo.pushed_at,
      isPrivate: repo.private
    }));
  });
}

export async function getFocusData(userId: string, username: string) {
  return cached(`focus:${userId}`, async () => {
    const octokit = await getOctokit(userId);

    // Failing CI runs
    const allCI = await fetchCIStatuses(userId);
    const failingCI = allCI.filter((s: any) => s.status === 'failure');

    // Stale PRs: authored + review-requested with updated_at >= 7 days ago
    const [authored, reviewRequested] = await Promise.all([
      octokit.rest.search.issuesAndPullRequests({
        q: `is:pr is:open author:${username}`,
        per_page: 20,
        sort: 'updated'
      }),
      octokit.rest.search.issuesAndPullRequests({
        q: `is:pr is:open review-requested:${username}`,
        per_page: 20,
        sort: 'updated'
      })
    ]);

    const allPRs = [...authored.data.items, ...reviewRequested.data.items];
    const stalePRs = allPRs
      .filter((pr: any) => staleness(pr.updated_at) === 'stale')
      .map((pr: any) => ({ ...pr, staleness: 'stale' as const }));

    // De-duplicate PRs that appear in both searches
    const seen = new Set<number>();
    const uniqueStalePRs = stalePRs.filter((pr: any) => {
      if (seen.has(pr.id)) return false;
      seen.add(pr.id);
      return true;
    });

    return { failingCI, stalePRs: uniqueStalePRs };
  });
}

export async function getLanguages(userId: string) {
  return cached(`languages:${userId}`, async () => {
    const repos = await getRepoStats(userId);
    const colorMap: Record<string, string> = languageColors;

    // Count repos per language
    const counts: Record<string, number> = {};
    for (const repo of repos) {
      const lang = repo.language ?? 'Unknown';
      counts[lang] = (counts[lang] || 0) + 1;
    }

    const total = repos.length;
    const languages = Object.entries(counts)
      .map(([name, count]) => ({
        name,
        color: colorMap[name] ?? '#8b8b8b',
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count);

    return { languages, totalRepos: total };
  });
}

export async function getActivity(userId: string, username: string) {
  return cached(`activity:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const to = new Date();
    const from = new Date();
    from.setFullYear(from.getFullYear() - 1);

    const query = `
      query($username: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                  color
                }
              }
            }
          }
        }
      }
    `;

    const result: any = await octokit.graphql(query, {
      username,
      from: from.toISOString(),
      to: to.toISOString()
    });

    return result.user.contributionsCollection.contributionCalendar;
  }, 600); // 10-minute TTL — contribution data changes slowly
}

export async function getNotifications(userId: string) {
  return cached(`notifications:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const { data } = await octokit.rest.activity.listNotificationsForAuthenticatedUser({
      all: false,
      per_page: 20,
    });
    return data.map(n => ({
      id: n.id,
      subject: n.subject,
      reason: n.reason,
      repository: n.repository?.full_name ?? null,
      updatedAt: n.updated_at,
      unread: n.unread,
      url: n.subject.url?.replace('api.github.com/repos', 'github.com').replace('/pulls/', '/pull/').replace('/issues/', '/issues/') ?? null,
    }));
  }, 60); // 1-minute TTL — notifications change frequently
}

export async function getReviewQueue(userId: string, username: string) {
  return cached(`review-queue:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const { data } = await octokit.rest.search.issuesAndPullRequests({
      q: `is:pr is:open review-requested:${username}`,
      per_page: 20,
      sort: 'created',
      order: 'asc',
    });
    return data.items.map((item: any) => ({
      ...item,
      staleness: staleness(item.updated_at),
      waitingDays: Math.floor((Date.now() - new Date(item.created_at).getTime()) / (1000 * 60 * 60 * 24)),
    }));
  });
}

export async function getRateLimit(userId: string) {
  return cached(`rate-limit:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const { data } = await octokit.rest.rateLimit.get();
    return {
      remaining: data.rate.remaining,
      limit: data.rate.limit,
      reset: data.rate.reset,
    };
  }, 30);
}

export async function getReleases(userId: string) {
  return cached(`releases:${userId}`, async () => {
    const repos = await getRepoStats(userId);
    const octokit = await getOctokit(userId);
    const releases = await Promise.all(
      repos.slice(0, 10).map(async (repo) => {
        try {
          const [owner, name] = repo.name.split('/');
          const { data } = await octokit.rest.repos.listReleases({ owner: owner!, repo: name!, per_page: 1 });
          if (data.length === 0) return null;
          const r = data[0]!;
          return { repo: repo.name, repoUrl: repo.url, tag: r.tag_name, name: r.name ?? r.tag_name, publishedAt: r.published_at, url: r.html_url };
        } catch { return null; }
      })
    );
    return releases.filter(Boolean).sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()).slice(0, 10);
  });
}

export async function getReviewAnalytics(userId: string, username: string) {
  return cached(`review-analytics:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split('T')[0];
    const { data: reviewed } = await octokit.rest.search.issuesAndPullRequests({ q: `is:pr reviewed-by:${username} updated:>=${dateStr}`, per_page: 1 });
    const { data: closedPRs } = await octokit.rest.search.issuesAndPullRequests({ q: `is:pr is:merged author:${username} closed:>=${dateStr}`, per_page: 1 });
    return { reviewedThisMonth: reviewed.total_count, mergedThisMonth: closedPRs.total_count };
  }, 300);
}

export async function getInsights(userId: string, username: string) {
  return cached(`insights:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const to = new Date();
    const from = new Date();
    from.setFullYear(from.getFullYear() - 1);

    const query = `
      query($username: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from, to: $to) {
            totalCommitContributions
            contributionCalendar {
              totalContributions
              weeks { contributionDays { date contributionCount weekday } }
            }
          }
        }
      }
    `;

    const result: any = await octokit.graphql(query, {
      username,
      from: from.toISOString(),
      to: to.toISOString(),
    });

    const calendar = result.user.contributionsCollection.contributionCalendar;
    const days = calendar.weeks.flatMap((w: any) => w.contributionDays);

    // Day of week breakdown
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const byDay = Array(7).fill(0);
    days.forEach((d: any) => { byDay[d.weekday] += d.contributionCount; });
    const bestDay = dayNames[byDay.indexOf(Math.max(...byDay))];

    // Current streak (consecutive days with commits, counting backwards from today)
    let streak = 0;
    const reversed = [...days].reverse();
    for (const d of reversed) {
      if (d.contributionCount > 0) streak++;
      else break;
    }

    return {
      totalCommits: result.user.contributionsCollection.totalCommitContributions,
      bestDay,
      currentStreak: streak,
      byDay: dayNames.map((name, i) => ({ day: name, count: byDay[i] })),
    };
  }, 600);
}

export async function getTeamData(userId: string) {
  return cached(`team:${userId}`, async () => {
    const octokit = await getOctokit(userId);
    const { data: orgs } = await octokit.rest.orgs.listForAuthenticatedUser({ per_page: 10 });
    
    const teamPRs: any[] = [];
    for (const org of orgs) {
      const { data: repos } = await octokit.rest.repos.listForOrg({ org: org.login, per_page: 20, sort: 'pushed' });
      const prResults = await Promise.all(
        repos.slice(0, 8).map(async (repo) => {
          try {
            const { data: prs } = await octokit.rest.pulls.list({ owner: org.login, repo: repo.name, state: 'open', per_page: 5, sort: 'updated' });
            return prs.map(pr => ({
              id: pr.id,
              title: pr.title,
              url: pr.html_url,
              repo: repo.full_name,
              author: pr.user?.login ?? 'unknown',
              authorAvatar: pr.user?.avatar_url ?? '',
              createdAt: pr.created_at,
              updatedAt: pr.updated_at,
              draft: pr.draft,
            }));
          } catch { return []; }
        })
      );
      teamPRs.push(...prResults.flat());
    }

    // Group by author
    const byAuthor: Record<string, any[]> = {};
    teamPRs.forEach(pr => {
      if (!byAuthor[pr.author]) byAuthor[pr.author] = [];
      byAuthor[pr.author]!.push(pr);
    });

    return {
      orgs: orgs.map(o => o.login),
      totalPRs: teamPRs.length,
      byAuthor: Object.entries(byAuthor)
        .map(([author, prs]) => ({ author, count: prs.length, prs: prs.slice(0, 5) }))
        .sort((a, b) => b.count - a.count),
    };
  }, 120);
}
