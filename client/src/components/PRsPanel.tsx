import { formatDistanceToNow } from 'date-fns'
import type { PullRequest } from '../types'
import { SkeletonRow } from './Skeleton'
import { PinButton } from './PinnedSection'

interface Props { data: { authored: PullRequest[]; reviewRequested: PullRequest[] } | undefined; isLoading: boolean; isError?: boolean }

const stalenessConfig: Record<string, { dot: string; label: string }> = {
  fresh: { dot: 'bg-success', label: 'Fresh' },
  aging: { dot: 'bg-warning', label: 'Aging' },
  stale: { dot: 'bg-danger', label: 'Stale' },
}

function PRCard({ pr }: { pr: PullRequest }) {
  const repo = pr.repository_url.split('/').slice(-2).join('/')
  const staleness = pr.staleness ?? 'stale'
  const config = stalenessConfig[staleness] ?? stalenessConfig.stale

  return (
    <a
      href={pr.html_url}
      target="_blank"
      rel="noreferrer"
      className="flex items-start gap-3 p-3 rounded-lg border border-border-default hover:border-border-default/80 hover:bg-bg-card-hover transition-colors duration-150 group"
    >
      <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-0.5 ${config.dot}`} title={config.label} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded bg-bg-card-hover border border-border-default font-mono">
            {repo}
          </span>
        </div>
        <div className="text-sm font-medium text-text-primary leading-snug group-hover:text-info transition-colors">
          {pr.title}
        </div>
        <div className="text-xs text-text-tertiary mt-1 flex items-center gap-2">
          {formatDistanceToNow(new Date(pr.updated_at))} ago
          <PinButton id={`pr-${pr.id}`} type="pr" title={pr.title} url={pr.html_url} subtitle={repo} />
        </div>
      </div>
    </a>
  )
}

export default function PRsPanel({ data, isLoading, isError }: Props) {
  const totalPRs = data ? data.authored.length + data.reviewRequested.length : 0

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 border-l-4 border-l-info">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Pull Requests</h2>
        <span className="text-xs text-text-tertiary">{isLoading ? '...' : `${totalPRs} open`}</span>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load pull requests</div>}

      {!isLoading && !isError && data && totalPRs === 0 && (
        <div className="text-text-secondary text-sm py-4 text-center">
          <div className="text-2xl mb-1">&#128076;</div>
          No open pull requests
        </div>
      )}

      {!isLoading && !isError && data && totalPRs > 0 && (
        <div className="space-y-4">
          {data.authored.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-text-secondary uppercase tracking-wide font-medium">Opened by you</span>
                <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded-full bg-bg-card-hover">{data.authored.length}</span>
              </div>
              <div className="space-y-1.5">
                {data.authored.slice(0, 5).map(pr => <PRCard key={pr.id} pr={pr} />)}
                {data.authored.length > 5 && (
                  <div className="text-xs text-text-tertiary text-center py-1">+{data.authored.length - 5} more</div>
                )}
              </div>
            </div>
          )}

          {data.reviewRequested.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-text-secondary uppercase tracking-wide font-medium">Review requested</span>
                <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded-full bg-bg-card-hover">{data.reviewRequested.length}</span>
              </div>
              <div className="space-y-1.5">
                {data.reviewRequested.slice(0, 5).map(pr => <PRCard key={pr.id} pr={pr} />)}
                {data.reviewRequested.length > 5 && (
                  <div className="text-xs text-text-tertiary text-center py-1">+{data.reviewRequested.length - 5} more</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
