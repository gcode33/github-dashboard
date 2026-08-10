import type { ActivityData } from '../types'

interface Props {
  data: ActivityData | undefined
  isLoading: boolean
  isError?: boolean
}

// GitHub's actual contribution color scale
const heatColors: Record<string, string> = {
  '#ebedf0': 'bg-[#161b22]',
  '#9be9a8': 'bg-[#0e4429]',
  '#40c463': 'bg-[#006d32]',
  '#30a14e': 'bg-[#26a641]',
  '#216e39': 'bg-[#39d353]',
}

function cellBg(githubColor: string): string {
  return heatColors[githubColor] ?? 'bg-[#161b22]'
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function getMonthLabels(weeks: { contributionDays: { date: string }[] }[]): { index: number; label: string }[] {
  const labels: { index: number; label: string }[] = []
  let lastMonth = -1
  weeks.forEach((week, wi) => {
    const firstDay = week.contributionDays[0]
    if (!firstDay) return
    const month = new Date(firstDay.date).getMonth()
    if (month !== lastMonth) {
      labels.push({ index: wi, label: MONTHS[month]! })
      lastMonth = month
    }
  })
  return labels
}

export default function ActivityHeatmap({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Activity</h2>
        {data && (
          <span className="text-sm text-text-secondary">
            {data.totalContributions.toLocaleString()} contributions in the last year
          </span>
        )}
      </div>

      {isLoading && (
        <div className="space-y-2">
          <div className="skeleton h-4 w-48" />
          <div className="skeleton h-24 w-full" />
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load activity</div>}

      {!isLoading && !isError && (!data || data.weeks.length === 0) && (
        <div className="text-text-secondary text-sm py-4 text-center">No contribution data available</div>
      )}

      {!isLoading && !isError && data && data.weeks.length > 0 && (
        <div className="overflow-x-auto">
          {/* Month labels */}
          <div className="flex gap-0.5 min-w-max mb-1 ml-0" style={{ paddingLeft: 0 }}>
            {getMonthLabels(data.weeks).map((m, i, arr) => (
              <span
                key={i}
                className="text-xs text-text-tertiary"
                style={{
                  position: 'relative',
                  left: `${m.index * 14}px`,
                  marginRight: i < arr.length - 1
                    ? `${((arr[i + 1]!.index - m.index) * 14) - 24}px`
                    : '0',
                }}
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* Grid */}
          <div className="flex gap-0.5 min-w-max">
            {data.weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.contributionDays.map((day, di) => (
                  <div
                    key={di}
                    className={`w-3.5 h-3.5 rounded-sm ${cellBg(day.color)}`}
                    title={`${day.date}: ${day.contributionCount} contributions`}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end gap-1 mt-3 text-xs text-text-tertiary">
            <span>Less</span>
            <div className="w-3.5 h-3.5 rounded-sm bg-[#161b22]" />
            <div className="w-3.5 h-3.5 rounded-sm bg-[#0e4429]" />
            <div className="w-3.5 h-3.5 rounded-sm bg-[#006d32]" />
            <div className="w-3.5 h-3.5 rounded-sm bg-[#26a641]" />
            <div className="w-3.5 h-3.5 rounded-sm bg-[#39d353]" />
            <span>More</span>
          </div>
        </div>
      )}
    </div>
  )
}
