import { useQuery } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'
import { api } from '../lib/api'
import type { Release } from '../types'

export default function ReleaseFeed() {
  const { data, isLoading } = useQuery<Release[]>({
    queryKey: ['releases'],
    queryFn: () => api.get('/api/releases').then(r => r.data),
  })

  if (isLoading || !data || data.length === 0) return null

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-accent">
      <h2 className="text-sm font-semibold text-text-primary mb-4">Recent Releases</h2>
      <div className="space-y-2">
        {data.slice(0, 5).map((r, i) => (
          <a
            key={i}
            href={r.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between p-2.5 rounded-lg border border-border-default hover:bg-bg-card-hover transition-colors duration-150 group"
          >
            <div className="min-w-0">
              <div className="text-xs text-text-tertiary font-mono">{r.repo}</div>
              <div className="text-sm font-medium text-text-primary group-hover:text-info transition-colors truncate">
                <span className="text-accent font-mono text-xs mr-1.5">{r.tag}</span>
                {r.name !== r.tag && r.name}
              </div>
            </div>
            <span className="text-xs text-text-tertiary flex-shrink-0 ml-3">
              {formatDistanceToNow(new Date(r.publishedAt))} ago
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
