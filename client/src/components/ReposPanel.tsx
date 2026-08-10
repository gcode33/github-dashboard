import { formatDistanceToNow } from 'date-fns'
import type { Repo } from '../types'
import { SkeletonRow } from './Skeleton'

interface Props { data: Repo[] | undefined; isLoading: boolean; isError?: boolean }

export default function ReposPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 border-l-4 border-l-purple-accent">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Recent Repos</h2>
        <span className="text-xs text-text-tertiary">{data?.length ?? '...'} repos</span>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load repos</div>}

      {!isLoading && !isError && data && data.length === 0 && (
        <div className="text-text-secondary text-sm py-4 text-center">No repos found</div>
      )}

      {!isLoading && !isError && data && data.length > 0 && (
        <div className="space-y-1.5">
          {data.map((repo, i) => (
            <a
              key={i}
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-3 rounded-lg border border-border-default hover:border-border-default/80 hover:bg-bg-card-hover transition-colors duration-150"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-text-primary truncate">
                    {repo.name.split('/')[1]}
                  </span>
                  {repo.isPrivate && (
                    <span className="flex items-center gap-0.5 text-xs text-text-tertiary px-1.5 py-0.5 rounded bg-bg-card-hover border border-border-default">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Private
                    </span>
                  )}
                </div>
                <div className="text-xs text-text-tertiary mt-0.5 flex items-center gap-2">
                  {repo.language && (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#8b8b8b' }} />
                      {repo.language}
                    </span>
                  )}
                  {repo.pushedAt && <span>pushed {formatDistanceToNow(new Date(repo.pushedAt))} ago</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 text-xs text-text-tertiary ml-3">
                {repo.stars > 0 && (
                  <span className="flex items-center gap-0.5">
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    {repo.stars}
                  </span>
                )}
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
