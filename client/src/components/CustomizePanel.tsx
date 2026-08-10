import { useState } from 'react'
import type { LayoutConfig } from '../lib/useLayout'

interface Props {
  config: LayoutConfig
  onToggle: (key: keyof LayoutConfig) => void
}

const items: { key: keyof LayoutConfig; label: string }[] = [
  { key: 'showReviewQueue', label: 'Review Queue' },
  { key: 'showReviewAnalytics', label: 'Your Impact' },
  { key: 'showReleaseFeed', label: 'Releases' },
  { key: 'showInsights', label: 'Coding Patterns' },
  { key: 'showHeatmap', label: 'Activity' },
  { key: 'showLanguageBar', label: 'Languages' },
  { key: 'showPRs', label: 'Pull Requests' },
  { key: 'showIssues', label: 'Assigned Issues' },
  { key: 'showCI', label: 'CI Status' },
  { key: 'showRepos', label: 'Recent Repos' },
]

export default function CustomizePanel({ config, onToggle }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-lg text-text-tertiary hover:text-text-secondary hover:bg-bg-card-hover transition-colors duration-150"
        title="Customize dashboard"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 w-56 bg-bg-card border border-border-default rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border-default text-xs font-semibold text-text-primary uppercase tracking-wide">
              Widgets
            </div>
            <div className="py-1 max-h-80 overflow-y-auto">
              {items.map(item => (
                <label key={item.key} className="flex items-center gap-3 px-4 py-2 hover:bg-bg-card-hover cursor-pointer transition-colors duration-75">
                  <input
                    type="checkbox"
                    checked={config[item.key]}
                    onChange={() => onToggle(item.key)}
                    className="w-4 h-4 rounded border-border-default bg-bg-card-hover accent-accent"
                  />
                  <span className="text-sm text-text-secondary">{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
