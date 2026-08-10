import { useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'

export default function ShareButton() {
  const queryClient = useQueryClient()

  async function handleShare() {
    try {
      const { data } = await api.post('/api/share')
      const url = data.url ?? `${window.location.origin}/shared/${data.token}`
      await navigator.clipboard.writeText(url)
      alert('Share link copied! Expires in 24 hours.')
    } catch {
      alert('Failed to create share link')
    }
  }

  return (
    <button
      onClick={handleShare}
      className="p-2 rounded-lg text-text-tertiary hover:text-text-secondary hover:bg-bg-card-hover transition-colors duration-150"
      title="Share dashboard"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
      </svg>
    </button>
  )
}

export function StandupExport() {
  const queryClient = useQueryClient()

  function handleExport() {
    const prs: any = queryClient.getQueryData(['prs'])
    const issues: any = queryClient.getQueryData(['issues'])
    const ci: any = queryClient.getQueryData(['ci'])
    const analytics: any = queryClient.getQueryData(['review-analytics'])

    const now = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    const lines = [
      `## Standup — ${now}`,
      '',
      `**Open PRs:** ${(prs?.authored?.length ?? 0) + (prs?.reviewRequested?.length ?? 0)}`,
      `**Assigned Issues:** ${issues?.length ?? 0}`,
      `**CI Status:** ${ci?.filter((s: any) => s.status === 'failure').length ?? 0} failing`,
      '',
    ]
    if (analytics) {
      lines.push(`**Reviewed (30d):** ${analytics.reviewedThisMonth} PRs`)
      lines.push(`**Merged (30d):** ${analytics.mergedThisMonth} PRs`)
      lines.push('')
    }
    if (prs?.authored?.length) {
      lines.push('### My PRs')
      prs.authored.forEach((pr: any) => lines.push(`- ${pr.title}`))
    }

    navigator.clipboard.writeText(lines.join('\n'))
    alert('Standup copied as markdown!')
  }

  return (
    <button
      onClick={handleExport}
      className="p-2 rounded-lg text-text-tertiary hover:text-text-secondary hover:bg-bg-card-hover transition-colors duration-150"
      title="Copy standup"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    </button>
  )
}
