import { useState } from 'react'
import type { ActivityData, ContributionDay } from '../types'

interface Props {
  data: ActivityData | undefined
  isLoading: boolean
  isError?: boolean
}

const heatColors: Record<string, string> = {
  '#ebedf0': 'bg-[#161b22]',
  '#9be9a8': 'bg-[#0e4429]',
  '#40c463': 'bg-[#006d32]',
  '#30a14e': 'bg-[#26a641]',
  '#216e39': 'bg-[#39d353]',
}

function cellBg(color: string): string {
  return heatColors[color] ?? 'bg-[#161b22]'
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface MonthInfo {
  index: number
  label: string
  monthNum: number
  endIndex: number
  days: ContributionDay[]
}

function getMonthInfo(weeks: { contributionDays: ContributionDay[] }[]): MonthInfo[] {
  const months: MonthInfo[] = []
  let lastMonth = -1
  let currentStart = 0

  weeks.forEach((week, wi) => {
    const day = week.contributionDays[0]
    if (!day) return
    const month = new Date(day.date).getMonth()
    if (month !== lastMonth) {
      if (months.length > 0) {
        months[months.length - 1]!.endIndex = wi
      }
      months.push({ index: wi, label: MONTHS[month]!, monthNum: month, endIndex: wi + 1, days: [] })
      lastMonth = month
      currentStart = wi
    }
  })
  // Set last month's end
  if (months.length > 0) {
    months[months.length - 1]!.endIndex = weeks.length
  }

  // Collect days per month
  months.forEach(m => {
    for (let i = m.index; i < m.endIndex; i++) {
      m.days.push(...weeks[i]!.contributionDays)
    }
  })

  return months
}

export default function ActivityHeatmap({ data, isLoading, isError }: Props) {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null)

  if (isLoading) {
    return (
      <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6">
        <div className="space-y-2">
          <div className="skeleton h-4 w-48" />
          <div className="skeleton h-24 w-full" />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6">
        <div className="text-danger text-sm">Failed to load activity</div>
      </div>
    )
  }

  if (!data || data.weeks.length === 0) {
    return (
      <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6">
        <div className="text-text-secondary text-sm py-4 text-center">No contribution data available</div>
      </div>
    )
  }

  const months = getMonthInfo(data.weeks)
  const selected = months.find(m => m.monthNum === selectedMonth)

  // Compute selected month stats
  let monthStats = null
  if (selected) {
    const total = selected.days.reduce((sum, d) => sum + d.contributionCount, 0)
    const activeDays = selected.days.filter(d => d.contributionCount > 0).length
    const bestDay = [...selected.days].sort((a, b) => b.contributionCount - a.contributionCount)[0]

    // Day-of-week breakdown for month
    const byDay = Array(7).fill(0)
    selected.days.forEach(d => { byDay[new Date(d.date).getDay()] += d.contributionCount })
    const bestWeekday = DAYS[byDay.indexOf(Math.max(...byDay))]

    monthStats = { total, activeDays, bestDay, bestWeekday, byDay }
  }

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Activity</h2>
        <span className="text-sm text-text-secondary">
          {data.totalContributions.toLocaleString()} contributions in the last year
        </span>
      </div>

      <div className="overflow-x-auto">
        {/* Month labels — clickable */}
        <div className="flex gap-0.5 min-w-max mb-1">
          {months.map((m, i, arr) => {
            const width = (m.endIndex - m.index) * 14
            return (
              <button
                key={i}
                onClick={() => setSelectedMonth(selectedMonth === m.monthNum ? null : m.monthNum)}
                className={`text-xs rounded px-1 py-0.5 -mx-0.5 transition-colors duration-150 hover:text-text-primary whitespace-nowrap ${
                  selectedMonth === m.monthNum
                    ? 'text-accent font-semibold bg-accent/10'
                    : 'text-text-tertiary'
                }`}
                style={{ minWidth: `${Math.max(width - 4, 20)}px` }}
              >
                {m.label}
              </button>
            )
          })}
        </div>

        {/* Grid — highlight selected month */}
        <div className="flex gap-0.5 min-w-max">
          {data.weeks.map((week, wi) => {
            const weekMonth = new Date(week.contributionDays[0]?.date ?? '').getMonth()
            const isInSelected = selectedMonth !== null && weekMonth === selectedMonth
            const isOutsideSelected = selectedMonth !== null && !isInSelected

            return (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.contributionDays.map((day, di) => (
                  <div
                    key={di}
                    className={`w-3.5 h-3.5 rounded-sm transition-all duration-150 ${
                      isOutsideSelected ? 'opacity-25' : ''
                    } ${cellBg(day.color)}`}
                    title={`${day.date}: ${day.contributionCount} contributions`}
                  />
                ))}
              </div>
            )
          })}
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

      {/* Month detail panel */}
      {monthStats && selected && (
        <div className="mt-4 pt-4 border-t border-border-default animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-baseline justify-between mb-3">
            <h3 className="text-sm font-semibold text-text-primary">
              {selected.label} {new Date(selected.days[0]?.date ?? '').getFullYear()}
            </h3>
            <button
              onClick={() => setSelectedMonth(null)}
              className="text-xs text-text-tertiary hover:text-text-secondary transition-colors"
            >
              Clear
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <div className="bg-bg-card-hover rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-text-primary">{monthStats.total}</div>
              <div className="text-xs text-text-tertiary">contributions</div>
            </div>
            <div className="bg-bg-card-hover rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-success">{monthStats.activeDays}</div>
              <div className="text-xs text-text-tertiary">active days</div>
            </div>
            <div className="bg-bg-card-hover rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-info">
                {monthStats.activeDays > 0
                  ? Math.round(monthStats.total / monthStats.activeDays)
                  : 0}
              </div>
              <div className="text-xs text-text-tertiary">avg / active day</div>
            </div>
            <div className="bg-bg-card-hover rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-warning">{monthStats.bestWeekday}</div>
              <div className="text-xs text-text-tertiary">best day of week</div>
            </div>
          </div>

          {/* Best single day */}
          {monthStats.bestDay && monthStats.bestDay.contributionCount > 0 && (
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-bg-card-hover border border-border-default">
              <span className="text-xs text-text-secondary">
                Most active: <span className="text-text-primary font-medium">{monthStats.bestDay.date}</span>
              </span>
              <span className="text-xs text-success font-semibold">
                {monthStats.bestDay.contributionCount} contributions
              </span>
            </div>
          )}

          {/* Mini day-of-week bars for the month */}
          <div className="flex items-end gap-1.5 h-10 mt-3">
            {monthStats.byDay.map((count, di) => {
              const max = Math.max(...monthStats!.byDay, 1)
              return (
                <div key={di} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div
                    className="w-full rounded-t-sm bg-accent/60 transition-all"
                    style={{ height: `${Math.max((count / max) * 100, 3)}%`, opacity: 0.2 + (count / max) * 0.8 }}
                  />
                  <span className={`text-[10px] ${DAYS[di] === monthStats!.bestWeekday ? 'text-warning font-semibold' : 'text-text-tertiary'}`}>
                    {DAYS[di]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
