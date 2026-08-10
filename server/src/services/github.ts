import { getOctokit } from '../lib/octokit';
import { cached } from '../lib/cache';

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

    return {
      authored: authored.data.items,
      reviewRequested: reviewRequested.data.items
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

    // GitHub's issues endpoint returns PRs too — filter them out
    return data.filter(item => !item.pull_request);
  });
}

export async function getCIStatuses(userId: string) {
  return cached(`ci:${userId}`, async () => {
    const octokit = await getOctokit(userId);

    const { data: repos } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'pushed',
      per_page: 10,
      affiliation: 'owner'
    });

    // Fetch latest workflow run for each repo in parallel
    const statuses = await Promise.all(
      repos.map(async (repo) => {
        try {
          const { data: runs } = await octokit.rest.actions.listWorkflowRunsForRepo({
            owner: repo.owner.login,
            repo: repo.name,
            per_page: 1
          });
          return {
            repo: repo.full_name,
            repoUrl: repo.html_url,
            status: runs.workflow_runs[0]?.conclusion ?? 'no runs',
            runUrl: runs.workflow_runs[0]?.html_url ?? null,
            branch: runs.workflow_runs[0]?.head_branch ?? null,
            updatedAt: runs.workflow_runs[0]?.updated_at ?? null
          };
        } catch {
          // Some repos have Actions disabled — skip them gracefully
          return null;
        }
      })
    );

    return statuses.filter(Boolean);
  });
}

export async function getRepoStats(userId: string) {
  return cached(`repos:${userId}`, async () => {
    const octokit = await getOctokit(userId);

    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'pushed',
      per_page: 8,
      affiliation: 'owner'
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