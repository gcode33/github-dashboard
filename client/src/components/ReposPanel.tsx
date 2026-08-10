import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import type { Repo } from '../types'
import { SkeletonRow } from './Skeleton'

interface Props { data: Repo[] | undefined; isLoading: boolean; isError?: boolean }

const INITIAL_SHOW = 5

// Compact inline language colors for the dots
const langColorMap: Record<string, string> = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
  Go: '#00ADD8', Rust: '#dea584', Java: '#b07219', Ruby: '#701516',
  'C++': '#f34b7d', C: '#555555', 'C#': '#178600', Shell: '#89e051',
  PHP: '#4F5D95', Swift: '#F05138', Kotlin: '#A97BFF', Dart: '#00B4AB',
  CSS: '#563d7c', HTML: '#e34c26', Vue: '#41b883', Svelte: '#ff3e00',
  Elixir: '#6e4a7e', Lua: '#000080', Rust: '#dea584',
}

function RepoRow({ repo }: { repo: Repo }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2.5 py-2 px-1 -mx-1 rounded-md hover:bg-bg-card-hover transition-colors duration-150 group"
    >
      {/* Language dot */}
      <span
        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: repo.language ? (langColorMap[repo.language] ?? '#8b8b8b') : '#30363d' }}
        title={repo.language ?? 'Unknown'}
      />

      {/* Repo name + owner */}
      <div className="min-w-0 flex-1">
        <span className="text-sm text-text-primary group-hover:text-info transition-colors truncate block">
          {repo.name.split('/')[1]}
        </span>
      </div>

      {/* Badges */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {repo.isPrivate && (
          <svg className="w-3 h-3 text-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24" title="Private">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        )}
        {repo.stars > 0 && (
          <span className="flex items-center gap-0.5 text-xs text-text-tertiary" title={`${repo.stars} stars`}>
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
            {repo.stars}
          </span>
        )}
        <span className="text-xs text-text-tertiary w-16 text-right tabular-nums flex-shrink-0">
          {repo.pushedAt ? formatDistanceToNow(new Date(repo.pushedAt), { addSuffix: true }) : ''}
        </span>
      </div>
    </a>
  )
}

export default function ReposPanel({ data, isLoading, isError }: Props) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? data : data?.slice(0, INITIAL_SHOW)
  const hasMore = data && data.length > INITIAL_SHOW

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 border-l-4 border-l-purple-accent">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-sm font-semibold text-text-primary">Recent Repos</h2>
        <span className="text-xs text-text-tertiary">{data?.length ?? '...'}</span>
      </div>

      {isLoading && (
        <div className="space-y-1">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load repos</div>}

      {!isLoading && !isError && data && data.length === 0 && (
        <div className="text-text-secondary text-sm py-2 text-center">No repos found</div>
      )}

      {!isLoading && !isError && visible && visible.length > 0 && (
        <>
          <div className="divide-y divide-border-default/50 -mx-1">
            {visible.map((repo, i) => <RepoRow key={i} repo={repo} />)}
          </div>

          {hasMore && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full mt-2 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-bg-card-hover rounded-md transition-colors duration-150"
            >
              {showAll ? 'Show less' : `Show all ${data!.length} repos`}
            </button>
          )}
        </>
      )}
    </div>
  )
}
