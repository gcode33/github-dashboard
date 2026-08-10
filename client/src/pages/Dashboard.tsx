import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { User } from '../types'
import PRsPanel from '../components/PRsPanel'
import IssuesPanel from '../components/IssuesPanel'
import CIPanel from '../components/CIPanel'
import ReposPanel from '../components/ReposPanel'

interface Props { user: User }

export default function Dashboard({ user }: Props) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const prs = useQuery({ queryKey: ['prs'], queryFn: () => api.get('/api/prs').then(r => r.data) })
  const issues = useQuery({ queryKey: ['issues'], queryFn: () => api.get('/api/issues').then(r => r.data) })
  const ci = useQuery({ queryKey: ['ci'], queryFn: () => api.get('/api/ci').then(r => r.data) })
  const repos = useQuery({ queryKey: ['repos'], queryFn: () => api.get('/api/repos').then(r => r.data) })

  async function handleLogout() {
    await api.post('/auth/logout')
    navigate('/login')
  }

  async function handleRefresh() {
    await api.post('/api/refresh')
    queryClient.invalidateQueries()
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={user.avatarUrl} alt={user.username} className="w-8 h-8 rounded-full" />
            <span className="font-medium">{user.username}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleRefresh} className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-md hover:bg-gray-800">
              Refresh
            </button>
            <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1.5 rounded-md hover:bg-gray-800">
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <PRsPanel data={prs.data} isLoading={prs.isLoading} isError={prs.isError} />
        <IssuesPanel data={issues.data} isLoading={issues.isLoading} isError={issues.isError} />
        <CIPanel data={ci.data} isLoading={ci.isLoading} isError={ci.isError} />
        <ReposPanel data={repos.data} isLoading={repos.isLoading} isError={repos.isError} />
      </main>
    </div>
  )
}