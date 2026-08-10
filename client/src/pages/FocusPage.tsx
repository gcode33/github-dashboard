import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { api } from '../lib/api'
import type { FocusData } from '../types'

export default function FocusPage() {
  const { data, isLoading, isError } = useQuery<FocusData>({
    queryKey: ['focus'],
    queryFn: () => api.get('/api/focus').then(r => r.data),
  })

  const hasFailures = data && data.failingCI.length > 0
  const hasStale = data && data.stalePRs.length > 0
  const allClear = data && !hasFailures && !hasStale

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-lg font-semibold text-white mb-6">Focus</h1>

      {isLoading && <div className="text-gray-400 text-sm">Loading...</div>}
      {isError && <div className="text-red-400 text-sm">Failed to load focus data</div>}

      {allClear && (
        <div className="bg-gray-900 rounded-xl border border-green-800 p-8 text-center">
          <div className="text-4xl mb-3">&#10003;</div>
          <div className="text-green-400 text-lg font-medium">All clear</div>
          <div className="text-gray-500 text-sm mt-1">No failing CI runs or stale PRs need your attention.</div>
        </div>
      )}

      {hasFailures && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-red-400 mb-3 uppercase tracking-wide">
            Failing CI ({data.failingCI.length})
          </h2>
          <div className="space-y-2">
            {data.failingCI.map((item, i) => (
              <a
                key={i}
                href={item.runUrl ?? item.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-lg border border-gray-800 bg-red-400/5 hover:border-red-800/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white truncate">{item.repo}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {item.branch && <span className="mr-2">{item.branch}</span>}
                    {item.updatedAt && <span>{formatDistanceToNow(new Date(item.updatedAt))} ago</span>}
                  </div>
                </div>
                <span className="text-xs text-red-400 flex-shrink-0 ml-3">failed</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {hasStale && (
        <section>
          <h2 className="text-sm font-semibold text-yellow-400 mb-3 uppercase tracking-wide">
            Stale PRs ({data.stalePRs.length})
          </h2>
          <div className="space-y-2">
            {data.stalePRs.map(pr => {
              const repo = pr.repository_url.split('/').slice(-2).join('/')
              return (
                <a
                  key={pr.id}
                  href={pr.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-3 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors"
                >
                  <div className="text-xs text-gray-500 mb-1">{repo}</div>
                  <div className="text-sm font-medium text-white leading-snug">{pr.title}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    last activity {formatDistanceToNow(new Date(pr.updated_at))} ago
                  </div>
                </a>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
