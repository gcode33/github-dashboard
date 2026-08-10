import { formatDistanceToNow } from 'date-fns'
import type { Issue } from '../types'

interface Props { data: Issue[] | undefined; isLoading: boolean; isError?: boolean }

export default function IssuesPanel({ data, isLoading, isError }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">Assigned Issues</h2>
      {isLoading && <div className="text-gray-500 text-sm">Loading...</div>}
      {isError && <div className="text-red-400 text-sm">Failed to load issues</div>}
      {data && data.length === 0 && <div className="text-gray-500 text-sm">No assigned issues</div>}
      {data && (
        <div className="space-y-2">
          {data.map(issue => (
            <a key={issue.id} href={issue.html_url} target="_blank" rel="noreferrer"
              className="block p-3 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors">
              <div className="text-xs text-gray-500 mb-1">{issue.repository_url.split('/').slice(-2).join('/')}</div>
              <div className="text-sm font-medium text-white leading-snug">{issue.title}</div>
              <div className="text-xs text-gray-500 mt-1">{formatDistanceToNow(new Date(issue.created_at))} ago</div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}