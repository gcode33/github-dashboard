import { formatDistanceToNow } from 'date-fns'
import type { PullRequest } from '../types'

interface Props { data: { authored: PullRequest[]; reviewRequested: PullRequest[] } | undefined; isLoading: boolean; isError?: boolean }

const stalenessDot: Record<string, string> = {
  fresh: 'bg-green-400',
  aging: 'bg-yellow-400',
  stale: 'bg-red-400',
}

function PRCard({ pr }: { pr: PullRequest }) {
  const repo = pr.repository_url.split('/').slice(-2).join('/')
  const dot = pr.staleness ? stalenessDot[pr.staleness] ?? 'bg-gray-600' : 'bg-gray-600'

  return (
    <a href={pr.html_url} target="_blank" rel="noreferrer"
      className="block p-3 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors">
      <div className="flex items-center gap-2 mb-1">
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} title={pr.staleness ?? 'unknown'} />
        <div className="text-xs text-gray-500">{repo}</div>
      </div>
      <div className="text-sm font-medium text-white leading-snug">{pr.title}</div>
      <div className="text-xs text-gray-500 mt-1">{formatDistanceToNow(new Date(pr.updated_at))} ago</div>
    </a>
  )
}

export default function PRsPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">
        Pull Requests
        <span className="ml-2 font-normal text-gray-500">
          {!data ? '...' : `${data.authored.length} authored, ${data.reviewRequested.length} review`}
        </span>
      </h2>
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
