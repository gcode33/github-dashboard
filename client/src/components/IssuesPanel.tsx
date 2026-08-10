import { formatDistanceToNow } from 'date-fns'
import type { Issue } from '../types'
import { SkeletonRow } from './Skeleton'

interface Props { data: Issue[] | undefined; isLoading: boolean; isError?: boolean }

export default function IssuesPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 border-l-4 border-l-success">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Assigned Issues</h2>
        <span className="text-xs text-text-tertiary">{data?.length ?? '...'} open</span>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load issues</div>}

      {!isLoading && !isError && data && data.length === 0 && (
        <div className="text-text-secondary text-sm py-4 text-center">
          <div className="text-2xl mb-1">&#9745;</div>
          No assigned issues
        </div>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="space-y-1.5">
          {data.map(issue => (
            <a
              key={issue.id}
              href={issue.html_url}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-3 p-3 rounded-lg border border-border-default hover:border-border-default/80 hover:bg-bg-card-hover transition-colors duration-150 group"
            >
              <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs text-text-tertiary px-1.5 py-0.5 rounded bg-bg-card-hover border border-border-default font-mono">
                    {issue.repository_url.split('/').slice(-2).join('/')}
                  </span>
                </div>
                <div className="text-sm font-medium text-text-primary leading-snug group-hover:text-info transition-colors">
                  {issue.title}
                </div>
                <div className="text-xs text-text-tertiary mt-1">
                  {formatDistanceToNow(new Date(issue.created_at))} ago
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
