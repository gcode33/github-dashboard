import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { InsightsData } from '../types'

export default function ContributionInsights() {
  const { data, isLoading } = useQuery<InsightsData>({
    queryKey: ['insights'],
    queryFn: () => api.get('/api/insights').then(r => r.data),
  })

  if (isLoading || !data) return null

  const maxCount = Math.max(...data.byDay.map(d => d.count), 1)

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-info">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Coding Patterns</h2>
        <div className="flex items-center gap-4 text-xs text-text-tertiary">
          <span>{data.totalCommits.toLocaleString()} commits this year</span>
          <span>🔥 {data.currentStreak}d streak</span>
          <span>Best: <span className="text-success">{data.bestDay}</span></span>
        </div>
      </div>

      {/* Day-of-week bars */}
      <div className="flex items-end gap-2 h-24">
        {data.byDay.map(d => (
          <div key={d.day} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
            <span className="text-[10px] text-text-tertiary font-medium">{d.count || ''}</span>
            <div
              className="w-full rounded-t-sm transition-all duration-500"
              style={{
                height: `${Math.max((d.count / maxCount) * 100, 2)}%`,
                backgroundColor: d.day === data.bestDay ? '#3fb950' : '#238636',
                opacity: d.day === data.bestDay ? 1 : 0.35 + (d.count / maxCount) * 0.4,
              }}
            />
            <span className={`text-[10px] ${d.day === data.bestDay ? 'text-success font-semibold' : 'text-text-tertiary'}`}>
              {d.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
