import { useState } from 'react'
import type { LanguageStat } from '../types'

interface Props {
  languages: LanguageStat[]
  totalRepos: number
  isLoading: boolean
  isError?: boolean
}

export default function LanguageBar({ languages, totalRepos, isLoading, isError }: Props) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? languages : languages.slice(0, 5)
  const hasMore = languages.length > 5

  return (
    <div className="bg-bg-card border border-border-default rounded-xl p-5 mb-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-semibold text-text-primary">Languages</h2>
        <span className="text-xs text-text-tertiary">{totalRepos} repos</span>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <div className="skeleton h-3 w-full rounded-full" />
          <div className="flex gap-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-5 w-20 rounded-full" />)}</div>
        </div>
      )}

      {isError && <div className="text-danger text-sm">Failed to load languages</div>}

      {!isLoading && !isError && languages.length === 0 && (
        <div className="text-text-secondary text-sm py-2">No repos found</div>
      )}

      {!isLoading && !isError && languages.length > 0 && (
        <>
          {/* Bar — clicking segments expands the legend */}
          <div className="flex h-3 rounded-full overflow-hidden mb-4">
            {languages.map(lang => (
              <div
                key={lang.name}
                role="button"
                tabIndex={0}
                onClick={() => setExpanded(true)}
                onKeyDown={e => e.key === 'Enter' && setExpanded(true)}
                className="h-full transition-all duration-300 cursor-pointer hover:opacity-80"
                style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                title={`${lang.name}: ${lang.percentage}% — click to expand`}
              />
            ))}
          </div>

          {/* Pill legend */}
          <div className="flex flex-wrap gap-1.5">
            {visible.map(lang => (
              <span
                key={lang.name}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs"
                style={{
                  backgroundColor: `${lang.color}18`,
                  color: lang.color,
                  border: `1px solid ${lang.color}30`,
                }}
              >
                {lang.name}
                <span style={{ opacity: 0.7 }}>{lang.percentage}%</span>
              </span>
            ))}
            {hasMore && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs text-text-secondary bg-bg-card-hover border border-border-default hover:border-border-default/80 hover:text-text-primary transition-colors duration-150"
              >
                {expanded ? (
                  <>Show less <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg></>
                ) : (
                  <>+{languages.length - 5} more <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></>
                )}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
