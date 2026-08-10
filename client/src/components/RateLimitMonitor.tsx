import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { RateLimit } from '../types'

export default function RateLimitMonitor() {
  const { data } = useQuery<RateLimit>({
    queryKey: ['rate-limit'],
    queryFn: () => api.get('/api/rate-limit').then(r => r.data),
    refetchInterval: 30_000,
  })

  if (!data) return null

  const pct = (data.remaining / data.limit) * 100
  const color = pct < 5 ? 'bg-danger' : pct < 20 ? 'bg-warning' : 'bg-success'
  const textColor = pct < 5 ? 'text-danger' : pct < 20 ? 'text-warning' : 'text-text-tertiary'

  return (
    <div className="px-3 pb-3">
      <div className="flex items-center justify-between text-[11px] text-text-tertiary mb-1">
        <span>API</span>
        <span className={textColor}>{data.remaining.toLocaleString()} / {data.limit.toLocaleString()}</span>
      </div>
      <div className="h-1 bg-bg-card-hover rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.max(pct, 1)}%` }} />
      </div>
    </div>
  )
}
