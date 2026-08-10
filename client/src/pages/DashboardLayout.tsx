import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { User, PullRequest, Issue, Repo } from '../types'
import CommandPalette from '../components/CommandPalette'
import NotificationsPanel from '../components/NotificationsPanel'
import RateLimitMonitor from '../components/RateLimitMonitor'

interface Props { user: User }

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardLayout({ user }: Props) {
  const queryClient = useQueryClient()
  const location = useLocation()
  const navigate = useNavigate()
  const [paletteOpen, setPaletteOpen] = useState(false)

  async function handleRefresh() {
    await api.post('/api/refresh')
    queryClient.invalidateQueries()
  }

  async function handleLogout() {
    await api.post('/auth/logout')
    window.location.href = '/login'
  }

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      // Don't capture when typing in inputs
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      // Cmd+K / Ctrl+K → command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen(p => !p)
        return
      }

      // Single key shortcuts (only when palette is closed)
      if (!paletteOpen) {
        if (e.key === 'd') { e.preventDefault(); navigate('/') }
        if (e.key === 'f') { e.preventDefault(); navigate('/focus') }
        if (e.key === 't') { e.preventDefault(); navigate('/team') }
        if (e.key === 'r') { e.preventDefault(); handleRefresh() }
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [paletteOpen, navigate])

  // Get cached data for command palette
  const prsData = queryClient.getQueryData<{ authored: PullRequest[]; reviewRequested: PullRequest[] }>(['prs'])
  const issuesData = queryClient.getQueryData<Issue[]>(['issues'])
  const reposData = queryClient.getQueryData<Repo[]>(['repos'])

  const allPRs = prsData ? [...prsData.authored, ...prsData.reviewRequested] : []
  const allIssues = issuesData ?? []
  const allRepos = reposData ?? []

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-bg-root text-text-primary flex flex-col md:flex-row">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-bg-card border-r border-border-default flex-shrink-0">
        {/* User block */}
        <div className="px-4 pt-5 pb-4">
          <div className="flex items-center gap-3">
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-10 h-10 rounded-full ring-2 ring-border-default"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-text-primary truncate">
                {user.username}
              </div>
              <div className="text-xs text-text-tertiary">Personal dashboard</div>
            </div>
            <NotificationsPanel />
          </div>
        </div>

        {/* Divider */}
        <div className="mx-4 border-t border-border-default" />

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-0.5">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-150 border-l-[3px] ${
                isActive
                  ? 'bg-bg-card-hover text-text-primary border-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover border-transparent'
              }`
            }
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
            </svg>
            Dashboard
            <kbd className="ml-auto text-[10px] text-text-tertiary bg-bg-card-hover px-1 rounded font-mono">D</kbd>
          </NavLink>

          <NavLink
            to="/focus"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-150 border-l-[3px] ${
                isActive
                  ? 'bg-bg-card-hover text-text-primary border-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover border-transparent'
              }`
            }
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Focus
            <kbd className="ml-auto text-[10px] text-text-tertiary bg-bg-card-hover px-1 rounded font-mono">F</kbd>
          </NavLink>

          <NavLink
            to="/team"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-150 border-l-[3px] ${
                isActive
                  ? 'bg-bg-card-hover text-text-primary border-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-card-hover border-transparent'
              }`
            }
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Team
            <kbd className="ml-auto text-[10px] text-text-tertiary bg-bg-card-hover px-1 rounded font-mono">T</kbd>
          </NavLink>

          {/* Cmd+K hint */}
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-text-tertiary hover:text-text-secondary hover:bg-bg-card-hover transition-colors duration-150 border-l-[3px] border-transparent"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Search...
            <kbd className="ml-auto text-[10px] text-text-tertiary bg-bg-card-hover px-1 rounded font-mono">⌘K</kbd>
          </button>
        </nav>

        {/* Bottom actions */}
        <div className="px-3 py-3 space-y-0.5 border-t border-border-default mx-4">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-bg-card-hover transition-colors duration-150"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
            <kbd className="ml-auto text-[10px] text-text-tertiary bg-bg-card-hover px-1 rounded font-mono">R</kbd>
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-text-tertiary hover:text-text-secondary hover:bg-bg-card-hover transition-colors duration-150"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>

        {/* Rate limit */}
        <RateLimitMonitor />
      </aside>

      {/* Bottom nav — mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-bg-card border-t border-border-default flex items-center justify-around py-2 z-50">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `p-2 rounded-lg transition-colors duration-150 ${
              isActive ? 'text-accent' : 'text-text-secondary'
            }`
          }
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
          </svg>
        </NavLink>
        <NavLink
          to="/focus"
          className={({ isActive }) =>
            `p-2 rounded-lg transition-colors duration-150 ${
              isActive ? 'text-accent' : 'text-text-secondary'
            }`
          }
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </NavLink>
        <button onClick={() => setPaletteOpen(true)} className="text-text-secondary hover:text-text-primary p-2 transition-colors duration-150">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>
        <button onClick={handleLogout} className="p-2">
          <img src={user.avatarUrl} alt={user.username} className="w-6 h-6 rounded-full ring-1 ring-border-default" />
        </button>
      </nav>

      {/* Content area */}
      <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-auto">
        <div className="max-w-7xl mx-auto mb-6">
          <h1 className="text-xl font-semibold text-text-primary">
            {getGreeting()}, {user.username}
          </h1>
          <p className="text-sm text-text-secondary mt-0.5">{today}</p>
        </div>

        <Outlet />
      </main>

      {/* Command palette */}
      <CommandPalette
        prs={allPRs}
        issues={allIssues}
        repos={allRepos}
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </div>
  )
}
