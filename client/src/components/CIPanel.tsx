import { formatDistanceToNow } from 'date-fns'
import type { CIStatus } from '../types'
import { SkeletonRow } from './Skeleton'

interface Props { data: CIStatus[] | undefined; isLoading: boolean; isError?: boolean }

const statusConfig: Record<string, { dot: string; badge: string; border: string; bg: string }> = {
  success: {
    dot: 'bg-success',
    badge: 'text-success bg-success/10 border-success/20',
    border: 'border-l-success',
    bg: 'bg-success/[0.03]',
  },
  failure: {
    dot: 'bg-danger',
    badge: 'text-danger bg-danger/10 border-danger/20',
    border: 'border-l-danger',
    bg: 'bg-danger/[0.03]',
  },
  cancelled: {
    dot: 'bg-text-tertiary',
    badge: 'text-text-tertiary bg-bg-card-hover border-border-default',
    border: 'border-l-text-tertiary',
    bg: '',
  },
  'no runs': {
    dot: 'bg-text-tertiary/30',
    badge: 'text-text-tertiary bg-bg-card-hover border-border-default',
    border: 'border-l-text-tertiary/30',
    bg: '',
  },
}

export default function CIPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 border-l-4 border-l-warning">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">CI Status</h2>
        <span className="text-xs text-text-tertiary">{data?.length ?? '...'} repos</span>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load CI statuses</div>}

      {!isLoading && !isError && data && data.length === 0 && (
        <div className="text-text-secondary text-sm py-4 text-center">No CI data available</div>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="space-y-1.5">
          {data.map((item, i) => {
            const config = statusConfig[item.status] ?? statusConfig['no runs']
            return (
              <a
                key={i}
                href={item.runUrl ?? item.repoUrl}
                target="_blank"
                rel="noreferrer"
                className={`flex items-center gap-3 p-3 rounded-lg border border-border-default border-l-4 ${config.border} ${config.bg} hover:bg-bg-card-hover transition-colors duration-150`}
              >
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${config.dot}`} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-text-primary truncate">{item.repo}</div>
                  {(item.branch || item.updatedAt) && (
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
                  )}
                </div>
                {/* Sparkline — last 5 runs */}
                {item.recentRuns && item.recentRuns.length > 1 && (
                  <div className="flex items-center gap-0.5 flex-shrink-0 mr-2">
                    {item.recentRuns.map((run, ri) => (
                      <div
                        key={ri}
                        className={`w-2 h-2 rounded-full ${
                          run.conclusion === 'success' ? 'bg-success' :
                          run.conclusion === 'failure' ? 'bg-danger' :
                          run.conclusion === 'cancelled' ? 'bg-text-tertiary' :
                          'bg-text-tertiary/30'
                        }`}
                        title={`Run #${item.recentRuns!.length - ri}: ${run.conclusion}`}
                      />
                    ))}
                  </div>
                )}
                <span className={`text-xs px-2 py-1 rounded-full border ${config.badge} flex-shrink-0`}>
                  {item.status}
                </span>
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
