interface Props {
  openPRs: number
  assignedIssues: number
  ciFailures: number
  languages: number
}

export default function StatRow({ openPRs, assignedIssues, ciFailures, languages }: Props) {
  const cards = [
    { label: 'open prs', value: openPRs },
    { label: 'assigned issues', value: assignedIssues },
    { label: 'ci failures', value: ciFailures, alert: ciFailures > 0 },
    { label: 'languages', value: languages },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {cards.map(card => (
        <div key={card.label} className="bg-gray-900 rounded-xl border border-gray-800 p-4 text-center">
          <div className={`text-2xl font-bold ${card.alert ? 'text-red-400' : 'text-white'}`}>
            {card.value}
          </div>
          <div className="text-xs text-gray-500 mt-1">{card.label}</div>
        </div>
      ))}
    </div>
  )
}
