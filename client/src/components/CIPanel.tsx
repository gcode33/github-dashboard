import { formatDistanceToNow } from 'date-fns'
import type { CIStatus } from '../types'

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
            <a
              key={i}
              href={item.runUrl ?? item.repoUrl}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                item.status === 'failure'
                  ? 'border-red-900/50 bg-red-400/5 hover:border-red-800'
                  : 'border-gray-800 hover:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot[item.status] ?? 'bg-gray-600'}`} />
                <div className="min-w-0">
                  <span className="text-sm text-white truncate block">{item.repo}</span>
                  {(item.branch || item.updatedAt) && (
                    <span className="text-xs text-gray-500">
                      {item.branch && <span>{item.branch}</span>}
                      {item.branch && item.updatedAt && <span className="mx-1">·</span>}
                      {item.updatedAt && <span>{formatDistanceToNow(new Date(item.updatedAt))} ago</span>}
                    </span>
                  )}
                </div>
              </div>
              <span className={`text-xs flex-shrink-0 ml-3 ${statusColor[item.status] ?? 'text-gray-400'}`}>
                {item.status}
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
