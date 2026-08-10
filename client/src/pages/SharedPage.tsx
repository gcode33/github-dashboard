import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

interface SharedData {
  username: string
  openPRs: number
  assignedIssues: number
  ciFailures: number
}

export default function SharedPage() {
  const { token } = useParams<{ token: string }>()
  const [data, setData] = useState<SharedData | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    axios.get(`/api/shared/${token}`).then(r => setData(r.data)).catch(() => setError(true))
  }, [token])

  if (error) return (
    <div className="min-h-screen bg-bg-root flex items-center justify-center">
      <div className="bg-bg-card border border-border-default rounded-xl p-8 text-center max-w-sm">
        <div className="text-3xl mb-3">⏰</div>
        <h1 className="text-lg font-semibold text-text-primary mb-1">Link expired</h1>
        <p className="text-sm text-text-secondary">This share link has expired or is no longer valid.</p>
      </div>
    </div>
  )

  if (!data) return (
    <div className="min-h-screen bg-bg-root flex items-center justify-center">
      <div className="skeleton h-40 w-72 rounded-xl" />
    </div>
  )

  return (
    <div className="min-h-screen bg-bg-root flex items-center justify-center p-4">
      <div className="bg-bg-card border border-border-default rounded-xl p-8 max-w-sm w-full text-center">
        <h1 className="text-xl font-bold text-text-primary mb-1">{data.username}'s Dashboard</h1>
        <p className="text-sm text-text-secondary mb-6">Shared snapshot</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-bg-card-hover rounded-lg p-3">
            <div className="text-2xl font-bold text-info">{data.openPRs}</div>
            <div className="text-xs text-text-tertiary">Open PRs</div>
          </div>
          <div className="bg-bg-card-hover rounded-lg p-3">
            <div className="text-2xl font-bold text-success">{data.assignedIssues}</div>
            <div className="text-xs text-text-tertiary">Issues</div>
          </div>
          <div className={`bg-bg-card-hover rounded-lg p-3 ${data.ciFailures > 0 ? 'col-span-2' : 'col-span-2'}`}>
            <div className={`text-2xl font-bold ${data.ciFailures > 0 ? 'text-danger' : 'text-success'}`}>
              {data.ciFailures > 0 ? data.ciFailures : '✓'}
            </div>
            <div className="text-xs text-text-tertiary">CI Failures</div>
          </div>
        </div>
        <p className="text-xs text-text-tertiary mt-6">Shared via GitHub Dashboard</p>
      </div>
    </div>
  )
}
