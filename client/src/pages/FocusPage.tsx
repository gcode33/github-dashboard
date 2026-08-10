import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { api } from '../lib/api'
import type { FocusData } from '../types'
import { SkeletonCard } from '../components/Skeleton'

export default function FocusPage() {
  const { data, isLoading, isError } = useQuery<FocusData>({
    queryKey: ['focus'],
    queryFn: () => api.get('/api/focus').then(r => r.data),
  })

  const failureCount = data?.failingCI.length ?? 0
  const staleCount = data?.stalePRs.length ?? 0
  const totalItems = failureCount + staleCount
  const allClear = data && totalItems === 0

  return (
    <div className="max-w-4xl mx-auto">
      {isLoading && (
        <div className="space-y-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {isError && (
        <div className="bg-bg-card border border-danger/40 rounded-xl p-6 text-center">
          <p className="text-danger text-sm">Failed to load focus data. Try refreshing.</p>
        </div>
      )}

      {/* Hero */}
      {!isLoading && !isError && (
        <div
          className={`rounded-xl border p-8 text-center mb-8 ${
            allClear
              ? 'bg-bg-card border-success/30'
              : 'bg-bg-card border-warning/30'
          }`}
        >
          {allClear ? (
            <>
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-success/10 border border-success/20 mx-auto mb-4">
                <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-success mb-1">All clear</h2>
              <p className="text-sm text-text-secondary">
                No failing CI runs or stale PRs need your attention.
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-warning/10 border border-warning/20 mx-auto mb-4">
                <svg className="w-8 h-8 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-text-primary mb-1">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} need your attention
              </h2>
              <p className="text-sm text-text-secondary">
                {failureCount > 0 && `${failureCount} failing CI ${failureCount === 1 ? 'run' : 'runs'}`}
                {failureCount > 0 && staleCount > 0 && ' · '}
                {staleCount > 0 && `${staleCount} stale ${staleCount === 1 ? 'PR' : 'PRs'}`}
              </p>
            </>
          )}
        </div>
      )}

      {/* Failing CI */}
      {!isLoading && !isError && failureCount > 0 && (
        <section className="mb-8">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-danger mb-3 uppercase tracking-wide">
            <span className="w-2.5 h-2.5 rounded-full bg-danger" />
            Failing CI
            <span className="text-xs text-danger/70 normal-case font-normal tracking-normal ml-1">
              ({failureCount})
            </span>
          </h2>
          <div className="space-y-1.5">
            {data!.failingCI.map((item, i) => (
              <a
                key={i}
                href={item.runUrl ?? item.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-3 rounded-lg border border-border-default border-l-4 border-l-danger bg-danger/[0.02] hover:bg-bg-card-hover transition-colors duration-150"
              >
                <div className="w-3 h-3 rounded-full bg-danger flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-text-primary truncate">{item.repo}</div>
                  <div className="text-xs text-text-tertiary mt-0.5 flex items-center gap-1.5 flex-wrap">
                    {item.branch && (
                      <span className="px-1.5 py-0.5 rounded bg-bg-card-hover border border-border-default font-mono text-[11px]">
                        {item.branch}
                      </span>
                    )}
                    {item.updatedAt && (
                      <span>{formatDistanceToNow(new Date(item.updatedAt))} ago</span>
                    )}
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full border border-danger/20 text-danger bg-danger/10 flex-shrink-0">
                  failed
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Stale PRs */}
      {!isLoading && !isError && staleCount > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-warning mb-3 uppercase tracking-wide">
            <span className="w-2.5 h-2.5 rounded-full bg-warning" />
            Stale PRs
            <span className="text-xs text-warning/70 normal-case font-normal tracking-normal ml-1">
              ({staleCount})
            </span>
          </h2>
          <div className="space-y-1.5">
            {data!.stalePRs.map(pr => (
              <a
                key={pr.id}
                href={pr.html_url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3 p-3 rounded-lg border border-border-default border-l-4 border-l-warning hover:bg-bg-card-hover transition-colors duration-150 group"
              >
                <div className="w-3 h-3 rounded-full bg-warning flex-shrink-0 mt-1" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded bg-bg-card-hover border border-border-default font-mono">
                      {pr.repository_url.split('/').slice(-2).join('/')}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-text-primary leading-snug group-hover:text-info transition-colors">
                    {pr.title}
                  </div>
                  <div className="text-xs text-text-tertiary mt-1">
                    last activity {formatDistanceToNow(new Date(pr.updated_at))} ago
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
