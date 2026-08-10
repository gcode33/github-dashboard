import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { PullRequest, CIStatus, Repo, LanguagesData, ActivityData } from '../types'
import StatRow from '../components/StatRow'
import LanguageBar from '../components/LanguageBar'
import ActivityHeatmap from '../components/ActivityHeatmap'
import PRsPanel from '../components/PRsPanel'
import IssuesPanel from '../components/IssuesPanel'
import CIPanel from '../components/CIPanel'
import ReposPanel from '../components/ReposPanel'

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

  return (
    <div className="max-w-7xl mx-auto">
      <StatRow
        openPRs={countOpenPRs(prs.data)}
        assignedIssues={issues.data?.length ?? 0}
        ciFailures={countCIFailures(ci.data)}
        languages={countLanguages(languages.data)}
      />

      <ActivityHeatmap data={activity.data} isLoading={activity.isLoading} isError={activity.isError} />

      <LanguageBar
        languages={languages.data?.languages ?? []}
        totalRepos={languages.data?.totalRepos ?? 0}
        isLoading={languages.isLoading}
        isError={languages.isError}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PRsPanel data={prs.data} isLoading={prs.isLoading} isError={prs.isError} />
        <IssuesPanel data={issues.data} isLoading={issues.isLoading} isError={issues.isError} />
        <CIPanel data={ci.data} isLoading={ci.isLoading} isError={ci.isError} />
        <ReposPanel data={repos.data} isLoading={repos.isLoading} isError={repos.isError} />
      </div>
    </div>
  )
}
