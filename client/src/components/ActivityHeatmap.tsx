import type { ActivityData } from '../types'

interface Props {
  data: ActivityData | undefined
  isLoading: boolean
  isError?: boolean
}

const colorMap: Record<string, string> = {
  '#ebedf0': 'bg-gray-800',
  '#9be9a8': 'bg-green-300/30',
  '#40c463': 'bg-green-400/50',
  '#30a14e': 'bg-green-500/70',
  '#216e39': 'bg-green-600',
}

function cellColor(githubColor: string): string {
  return colorMap[githubColor] ?? 'bg-gray-800'
}

export default function ActivityHeatmap({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 mb-6">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">
        Activity
        {data && (
          <span className="ml-2 font-normal text-gray-500">
            {data.totalContributions} contributions in the last year
          </span>
        )}
      </h2>
      {isLoading && <div className="text-gray-500 text-sm">Loading...</div>}
      {isError && <div className="text-red-400 text-sm">Failed to load activity</div>}
      {!isLoading && !isError && (!data || data.weeks.length === 0) && (
        <div className="text-gray-500 text-sm">No contribution data</div>
      )}
      {!isLoading && !isError && data && data.weeks.length > 0 && (
        <div className="overflow-x-auto">
          <div className="flex gap-0.5 min-w-max">
            {data.weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.contributionDays.map((day, di) => (
                  <div
                    key={di}
                    className={`w-3 h-3 rounded-sm ${cellColor(day.color)}`}
                    title={`${day.date}: ${day.contributionCount} contributions`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
