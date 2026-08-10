interface CardData {
  label: string
  value: number
  icon: React.ReactNode
  alert?: boolean
}

interface Props {
  openPRs: number
  assignedIssues: number
  ciFailures: number
  languages: number
}

export default function StatRow({ openPRs, assignedIssues, ciFailures, languages }: Props) {
  const cards: CardData[] = [
    {
      label: 'open prs',
      value: openPRs,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      ),
    },
    {
      label: 'assigned issues',
      value: assignedIssues,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'ci failures',
      value: ciFailures,
      alert: ciFailures > 0,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'languages',
      value: languages,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {cards.map(card => (
        <div
          key={card.label}
          className={`bg-bg-card border rounded-xl p-4 hover:bg-bg-card-hover transition-colors duration-150 ${
            card.alert
              ? 'border-danger/40 pulse-ring'
              : 'border-border-default'
          }`}
        >
          <div className={`mb-2 ${card.alert ? 'text-danger' : 'text-info'}`}>
            {card.icon}
          </div>
          <div className={`text-2xl font-bold ${card.alert ? 'text-danger' : 'text-text-primary'}`}>
            {card.value}
          </div>
          <div className="text-xs text-text-tertiary mt-0.5">{card.label}</div>
        </div>
      ))}
    </div>
  )
}
