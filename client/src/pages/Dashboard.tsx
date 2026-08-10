import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { api } from '../lib/api'
import type { PullRequest, CIStatus, Repo, LanguagesData, ActivityData, ReviewQueuePR } from '../types'
import StatRow from '../components/StatRow'
import LanguageBar from '../components/LanguageBar'
import ActivityHeatmap from '../components/ActivityHeatmap'
import PRsPanel from '../components/PRsPanel'
import IssuesPanel from '../components/IssuesPanel'
import CIPanel from '../components/CIPanel'
import ReposPanel from '../components/ReposPanel'
import ReleaseFeed from '../components/ReleaseFeed'
import ReviewAnalyticsPanel from '../components/ReviewAnalyticsPanel'
import ContributionInsights from '../components/ContributionInsights'
import PinnedSection from '../components/PinnedSection'
import CustomizePanel from '../components/CustomizePanel'
import ShareButton, { StandupExport } from '../components/ShareButton'
import { useLayout } from '../lib/useLayout'

function countOpenPRs(data: { authored: PullRequest[]; reviewRequested: PullRequest[] } | undefined) {
  if (!data) return 0
  return data.authored.length + data.reviewRequested.length
}

function countCIFailures(data: CIStatus[] | undefined) {
  if (!data) return 0
  return data.filter(s => s.status === 'failure').length
}

function countLanguages(data: LanguagesData | undefined) {
  if (!data) return 0
  return data.languages.length
}

function ReviewQueueCard({ pr }: { pr: ReviewQueuePR }) {
  const urgency = pr.waitingDays > 3 ? 'text-danger' : pr.waitingDays > 1 ? 'text-warning' : 'text-success'
  const repo = pr.repository_url.split('/').slice(-2).join('/')

  return (
    <a
      href={pr.html_url}
      target="_blank"
      rel="noreferrer"
      className="flex items-start gap-3 p-3 rounded-lg border border-border-default hover:border-border-default/80 hover:bg-bg-card-hover transition-colors duration-150 group"
    >
      <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-0.5 ${urgency === 'text-danger' ? 'bg-danger' : urgency === 'text-warning' ? 'bg-warning' : 'bg-success'}`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded bg-bg-card-hover border border-border-default font-mono">
            {repo}
          </span>
        </div>
        <div className="text-sm font-medium text-text-primary leading-snug group-hover:text-info transition-colors">
          {pr.title}
        </div>
      </div>
      <div className={`text-xs flex-shrink-0 font-medium ${urgency} mt-0.5`}>
        {pr.waitingDays === 0 ? 'today' : `${pr.waitingDays}d`}
      </div>
    </a>
  )
}

export default function DashboardPage() {
  const prs = useQuery<{ authored: PullRequest[]; reviewRequested: PullRequest[] }>({
    queryKey: ['prs'],
    queryFn: () => api.get('/api/prs').then(r => r.data),
  })
  const issues = useQuery({
    queryKey: ['issues'],
    queryFn: () => api.get('/api/issues').then(r => r.data),
  })
  const ci = useQuery<CIStatus[]>({
    queryKey: ['ci'],
    queryFn: () => api.get('/api/ci').then(r => r.data),
  })
  const repos = useQuery<Repo[]>({
    queryKey: ['repos'],
    queryFn: () => api.get('/api/repos').then(r => r.data),
  })
  const languages = useQuery<LanguagesData>({
    queryKey: ['languages'],
    queryFn: () => api.get('/api/languages').then(r => r.data),
  })
  const activity = useQuery<ActivityData>({
    queryKey: ['activity'],
    queryFn: () => api.get('/api/activity').then(r => r.data),
  })
  const reviewQueue = useQuery<ReviewQueuePR[]>({
    queryKey: ['review-queue'],
    queryFn: () => api.get('/api/review-queue').then(r => r.data),
  })

  const { config, toggle } = useLayout()

  return (
    <div className="max-w-7xl mx-auto">
      {/* Actions row */}
      <div className="flex items-center justify-end gap-1 mb-4">
        <ShareButton />
        <StandupExport />
        <CustomizePanel config={config} onToggle={toggle} />
      </div>

      <PinnedSection />

      <StatRow
        openPRs={countOpenPRs(prs.data)}
        assignedIssues={issues.data?.length ?? 0}
        ciFailures={countCIFailures(ci.data)}
        languages={countLanguages(languages.data)}
      />

      {/* Review Queue */}
      {config.showReviewQueue && !reviewQueue.isLoading && reviewQueue.data && reviewQueue.data.length > 0 && (
        <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-purple-accent">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-sm font-semibold text-text-primary">Review Queue</h2>
            <span className="text-xs text-text-tertiary">{reviewQueue.data.length} waiting</span>
          </div>
          <div className="space-y-1.5">
            {reviewQueue.data.slice(0, 5).map(pr => <ReviewQueueCard key={pr.id} pr={pr} />)}
          </div>
        </div>
      )}

      {config.showReviewAnalytics && <ReviewAnalyticsPanel />}
      {config.showReleaseFeed && <ReleaseFeed />}
      {config.showInsights && <ContributionInsights />}

      {config.showHeatmap && <ActivityHeatmap data={activity.data} isLoading={activity.isLoading} isError={activity.isError} />}

      {config.showLanguageBar && (
        <LanguageBar
          languages={languages.data?.languages ?? []}
          totalRepos={languages.data?.totalRepos ?? 0}
          isLoading={languages.isLoading}
          isError={languages.isError}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {config.showPRs && <PRsPanel data={prs.data} isLoading={prs.isLoading} isError={prs.isError} />}
        {config.showIssues && <IssuesPanel data={issues.data} isLoading={issues.isLoading} isError={issues.isError} />}
        {config.showCI && <CIPanel data={ci.data} isLoading={ci.isLoading} isError={ci.isError} />}
        {config.showRepos && <ReposPanel data={repos.data} isLoading={repos.isLoading} isError={repos.isError} />}
      </div>
    </div>
  )
}
