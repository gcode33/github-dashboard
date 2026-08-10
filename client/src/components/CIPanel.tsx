import { formatDistanceToNow } from 'date-fns'
import { CIStatus } from '../types'

interface Props { data: CIStatus[] | undefined; isLoading: boolean; isError?: boolean }

const statusColor: Record<string, string> = {
  success: 'text-green-400',
  failure: 'text-red-400',
  cancelled: 'text-gray-500',
  'no runs': 'text-gray-600',
}

const statusDot: Record<string, string> = {
  success: 'bg-green-400',
  failure: 'bg-red-400',
  cancelled: 'bg-gray-500',
  'no runs': 'bg-gray-700',
}

export default function CIPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">CI Status</h2>
      {isLoading && <div className="text-gray-500 text-sm">Loading...</div>}
      {isError && <div className="text-red-400 text-sm">Failed to load CI statuses</div>}
      {data && (
        <div className="space-y-2">
          {data.map((item, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-800">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot[item.status] ?? 'bg-gray-600'}`} />
                <span className="text-sm text-white truncate">{item.repo}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`text-xs ${statusColor[item.status] ?? 'text-gray-400'}`}>{item.status}</span>
                {item.runUrl && (
                  <a href={item.runUrl} target="_blank" rel="noreferrer" className="text-xs text-gray-600 hover:text-gray-400">↗</a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}