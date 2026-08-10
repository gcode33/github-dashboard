export interface User {
  id: string
  githubId: string
  username: string
  avatarUrl: string
  createdAt: string
}

export interface PullRequest {
  id: number
  title: string
  html_url: string
  repository_url: string
  created_at: string
  updated_at: string
  labels: { name: string; color: string }[]
  user: { login: string; avatar_url: string }
  staleness?: 'fresh' | 'aging' | 'stale'
}

export interface Issue {
  id: number
  title: string
  html_url: string
  repository_url: string
  created_at: string
  updated_at: string
  labels: { name: string; color: string }[]
}

export interface CIStatus {
  repo: string
  repoUrl: string
  status: string
  runUrl: string | null
  branch: string | null
  updatedAt: string | null
  recentRuns?: { conclusion: string; id: number }[]
}

export interface Repo {
  name: string
  url: string
  stars: number
  forks: number
  language: string | null
  pushedAt: string | null
  isPrivate: boolean
}

export interface LanguageStat {
  name: string
  color: string
  count: number
  percentage: number
}

export interface LanguagesData {
  languages: LanguageStat[]
  totalRepos: number
}

export interface ContributionDay {
  date: string
  contributionCount: number
  color: string
}

export interface ContributionWeek {
  contributionDays: ContributionDay[]
}

export interface ActivityData {
  totalContributions: number
  weeks: ContributionWeek[]
}

export interface FocusData {
  failingCI: CIStatus[]
  stalePRs: PullRequest[]
}

export interface Notification {
  id: string
  subject: { title: string; type: string; url: string | null }
  reason: string
  repository: string | null
  updatedAt: string
  unread: boolean
  url: string | null
}

export interface ReviewQueuePR extends PullRequest {
  waitingDays: number
}

export interface RateLimit {
  remaining: number
  limit: number
  reset: number
}

export interface Release {
  repo: string
  repoUrl: string
  tag: string
  name: string
  publishedAt: string
  url: string
}

export interface ReviewAnalytics {
  reviewedThisMonth: number
  mergedThisMonth: number
}

export interface DayBreakdown { day: string; count: number }

export interface InsightsData {
  totalCommits: number
  bestDay: string
  currentStreak: number
  byDay: DayBreakdown[]
}

export interface TeamMember {
  author: string
  count: number
  prs: { id: number; title: string; url: string; repo: string; createdAt: string }[]
}

export interface TeamData {
  orgs: string[]
  totalPRs: number
  byAuthor: TeamMember[]
}

export interface PinnedItem {
  type: 'pr' | 'issue' | 'repo'
  id: string
  title: string
  url: string
  subtitle: string
}
