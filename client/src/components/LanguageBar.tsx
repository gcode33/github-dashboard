import type { LanguageStat } from '../types'

interface Props {
  languages: LanguageStat[]
  totalRepos: number
  isLoading: boolean
  isError?: boolean
}

export default function LanguageBar({ languages, totalRepos, isLoading, isError }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 mb-6">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">Language Breakdown</h2>
      {isLoading && <div className="text-gray-500 text-sm">Loading...</div>}
      {isError && <div className="text-red-400 text-sm">Failed to load languages</div>}
      {!isLoading && !isError && languages.length === 0 && (
        <div className="text-gray-500 text-sm">No repos found</div>
      )}
      {!isLoading && !isError && languages.length > 0 && (
        <>
          <div className="flex h-2 rounded-full overflow-hidden mb-3">
            {languages.map(lang => (
              <div
                key={lang.name}
                className="h-full transition-all"
                style={{
                  width: `${lang.percentage}%`,
                  backgroundColor: lang.color,
                }}
                title={`${lang.name}: ${lang.percentage}%`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            {languages.map(lang => (
              <div key={lang.name} className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: lang.color }} />
                {lang.name} <span className="text-gray-600">{lang.percentage}%</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
