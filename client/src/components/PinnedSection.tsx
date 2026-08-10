import { useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { PullRequest, Issue, Repo } from '../types'
import { usePinned } from '../lib/usePinned'

function PinButton({ id, type, title, url, subtitle }: {
  id: string; type: 'pr' | 'issue' | 'repo'; title: string; url: string; subtitle: string
}) {
  const { isPinned, togglePin } = usePinned()
  const pinned = isPinned(id)

  return (
    <button
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); togglePin({ id, type, title, url, subtitle }) }}
      className={`p-1 rounded transition-colors duration-100 ${pinned ? 'text-warning' : 'text-text-tertiary hover:text-warning opacity-0 group-hover:opacity-100'}`}
      title={pinned ? 'Unpin' : 'Pin'}
    >
      <svg className="w-3.5 h-3.5" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    </button>
  )
}

export default function PinnedSection() {
  const { pinned, togglePin } = usePinned()

  if (pinned.length === 0) return null

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6 border-l-4 border-l-warning">
      <h2 className="text-sm font-semibold text-text-primary mb-3">Pinned</h2>
      <div className="space-y-1.5">
        {pinned.map(item => (
          <div key={item.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border-default hover:bg-bg-card-hover transition-colors duration-150 group">
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono flex-shrink-0 ${
              item.type === 'pr' ? 'bg-info/10 text-info' : item.type === 'issue' ? 'bg-success/10 text-success' : 'bg-purple-accent/10 text-purple-accent'
            }`}>
              {item.type.toUpperCase()}
            </span>
            <a href={item.url} target="_blank" rel="noreferrer" className="text-sm text-text-primary truncate flex-1 hover:text-info transition-colors">
              {item.title}
            </a>
            <span className="text-xs text-text-tertiary flex-shrink-0">{item.subtitle}</span>
            <button onClick={() => togglePin(item)} className="text-text-tertiary hover:text-warning p-0.5 transition-colors opacity-0 group-hover:opacity-100" title="Unpin">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export { PinButton }
