import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { api } from '../lib/api'
import type { TeamData } from '../types'

export default function TeamPage() {
  const { data, isLoading, isError } = useQuery<TeamData>({
    queryKey: ['team'],
    queryFn: () => api.get('/api/team').then(r => r.data),
  })

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-xl font-semibold text-text-primary mb-6">Team</h1>

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-bg-card border border-border-default rounded-xl p-5">
              <div className="skeleton h-4 w-32 mb-3" />
              <div className="skeleton h-3 w-full mb-2" />
              <div className="skeleton h-3 w-2/3" />
            </div>
          ))}
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load team data</div>}

      {!isLoading && !isError && data && (
        <>
          {/* Org badges */}
          {data.orgs.length > 0 && (
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs text-text-tertiary">Organizations:</span>
              {data.orgs.map(org => (
                <span key={org} className="text-xs px-2 py-0.5 rounded-full bg-info/10 text-info border border-info/20 font-mono">
                  {org}
                </span>
              ))}
            </div>
          )}

          {/* Summary */}
          <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-accent">
            <div className="flex items-baseline justify-between">
              <h2 className="text-sm font-semibold text-text-primary">Open PRs Across Teams</h2>
              <span className="text-sm text-text-secondary">{data.totalPRs} open</span>
            </div>
          </div>

          {/* By author */}
          {data.byAuthor.length === 0 && (
            <div className="text-text-secondary text-sm py-8 text-center">No open PRs found across organizations.</div>
          )}

          <div className="space-y-4">
            {data.byAuthor.map(member => (
              <div key={member.author} className="bg-bg-card border border-border-default rounded-xl p-5">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-sm font-semibold text-text-primary">{member.author}</h3>
                  <span className="text-xs text-text-tertiary">{member.count} PR{member.count !== 1 ? 's' : ''}</span>
                </div>
                <div className="space-y-1.5">
                  {member.prs.map(pr => (
                    <a
                      key={pr.id}
                      href={pr.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 p-2.5 rounded-lg border border-border-default hover:bg-bg-card-hover transition-colors duration-150 group"
                    >
                      <span className="text-xs text-text-tertiary font-mono flex-shrink-0">{pr.repo}</span>
                      <span className="text-sm text-text-primary truncate group-hover:text-info transition-colors">
                        {pr.title}
                      </span>
                      <span className="text-xs text-text-tertiary flex-shrink-0 ml-auto">
                        {formatDistanceToNow(new Date(pr.createdAt))} ago
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
