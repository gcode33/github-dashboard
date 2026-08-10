import { formatDistanceToNow } from 'date-fns'
import { PullRequest } from '../types'

interface Props { data: { authored: PullRequest[]; reviewRequested: PullRequest[] } | undefined; isLoading: boolean; isError?: boolean }

function PRCard({ pr }: { pr: PullRequest }) {
  const repo = pr.repository_url.split('/').slice(-2).join('/')
  return (
    <a href={pr.html_url} target="_blank" rel="noreferrer"
      className="block p-3 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors">
      <div className="text-xs text-gray-500 mb-1">{repo}</div>
      <div className="text-sm font-medium text-white leading-snug">{pr.title}</div>
      <div className="text-xs text-gray-500 mt-1">{formatDistanceToNow(new Date(pr.created_at))} ago</div>
    </a>
  )
}

export default function PRsPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">Pull Requests</h2>
      {isLoading && <div className="text-gray-500 text-sm">Loading...</div>}
      {isError && <div className="text-red-400 text-sm">Failed to load pull requests</div>}
      {data && (
        <div className="space-y-4">
          {data.authored.length > 0 && (
            <div>
              <div className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Opened by you</div>
              <div className="space-y-2">{data.authored.map(pr => <PRCard key={pr.id} pr={pr} />)}</div>
            </div>
          )}
          {data.reviewRequested.length > 0 && (
            <div>
              <div className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Review requested</div>
              <div className="space-y-2">{data.reviewRequested.map(pr => <PRCard key={pr.id} pr={pr} />)}</div>
            </div>
          )}
          {data.authored.length === 0 && data.reviewRequested.length === 0 && (
            <div className="text-gray-500 text-sm">No open pull requests</div>
          )}
        </div>
      )}
    </div>
  )
}