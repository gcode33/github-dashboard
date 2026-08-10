import type { LanguageStat } from '../types'

interface Props {
  languages: LanguageStat[]
  totalRepos: number
  isLoading: boolean
  isError?: boolean
}

export default function LanguageBar({ languages, totalRepos, isLoading, isError }: Props) {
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
          {/* Bar */}
          <div className="flex h-3 rounded-full overflow-hidden mb-4">
            {languages.map(lang => (
              <div
                key={lang.name}
                className="h-full transition-all duration-300"
                style={{
                  width: `${lang.percentage}%`,
                  backgroundColor: lang.color,
                }}
                title={`${lang.name}: ${lang.percentage}%`}
              />
            ))}
          </div>

          {/* Pill legend — show top 5, collapse rest */}
          <div className="flex flex-wrap gap-1.5">
            {languages.slice(0, 5).map(lang => (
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
            {languages.length > 5 && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs text-text-tertiary bg-bg-card-hover border border-border-default">
                +{languages.length - 5} more
              </span>
            )}
          </div>
        </>
      )}
    </div>
  )
}
