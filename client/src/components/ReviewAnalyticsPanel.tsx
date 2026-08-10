import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { ReviewAnalytics } from '../types'
import { SkeletonStat } from './Skeleton'

export default function ReviewAnalyticsPanel() {
  const { data, isLoading } = useQuery<ReviewAnalytics>({
    queryKey: ['review-analytics'],
    queryFn: () => api.get('/api/review-analytics').then(r => r.data),
  })

  if (isLoading) {
    return (
      <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-info">
        <h2 className="text-sm font-semibold text-text-primary mb-4">Your Impact</h2>
        <div className="grid grid-cols-2 gap-3">
          <SkeletonStat />
          <SkeletonStat />
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-info">
      <h2 className="text-sm font-semibold text-text-primary mb-4">Your Impact (30 days)</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-bg-card-hover rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-purple-accent">{data.reviewedThisMonth}</div>
          <div className="text-xs text-text-tertiary mt-0.5">PRs reviewed</div>
        </div>
        <div className="bg-bg-card-hover rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-success">{data.mergedThisMonth}</div>
          <div className="text-xs text-text-tertiary mt-0.5">PRs merged</div>
        </div>
      </div>
    </div>
  )
}
