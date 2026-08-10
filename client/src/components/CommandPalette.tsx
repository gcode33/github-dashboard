import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { PullRequest, Issue, Repo } from '../types'
import Logo from './Logo'

interface Props {
  prs: PullRequest[]
  issues: Issue[]
  repos: Repo[]
  isOpen: boolean
  onClose: () => void
}

interface SearchItem {
  id: string
  title: string
  subtitle: string
  icon: 'pr' | 'issue' | 'repo' | 'nav' | 'action'
  action: () => void
  url?: string
}

export default function CommandPalette({ prs, issues, repos, isOpen, onClose }: Props) {
  const [query, setQuery] = useState('')
  const [selectedIdx, setSelectedIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIdx(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  const handleRefresh = useCallback(async () => {
    await api.post('/api/refresh')
    queryClient.invalidateQueries()
    onClose()
  }, [queryClient, onClose])

  // Build search items
  const items: SearchItem[] = [
    // Navigation
    { id: 'nav-dash', title: 'Dashboard', subtitle: 'Go to dashboard', icon: 'nav', action: () => { navigate('/'); onClose() } },
    { id: 'nav-focus', title: 'Focus', subtitle: 'Triage view', icon: 'nav', action: () => { navigate('/focus'); onClose() } },
    // Actions
    { id: 'act-refresh', title: 'Refresh data', subtitle: 'Fetch latest from GitHub', icon: 'action', action: handleRefresh },
    // PRs
    ...prs.map(pr => ({
      id: `pr-${pr.id}`,
      title: pr.title,
      subtitle: pr.repository_url.split('/').slice(-2).join('/'),
      icon: 'pr' as const,
      action: () => { window.open(pr.html_url, '_blank'); onClose() },
    })),
    // Issues
    ...issues.map(issue => ({
      id: `issue-${issue.id}`,
      title: issue.title,
      subtitle: issue.repository_url.split('/').slice(-2).join('/'),
      icon: 'issue' as const,
      action: () => { window.open(issue.html_url, '_blank'); onClose() },
    })),
    // Repos
    ...repos.map(repo => ({
      id: `repo-${repo.name}`,
      title: repo.name,
      subtitle: `${repo.language ?? 'Unknown'} · ${repo.stars} stars`,
      icon: 'repo' as const,
      action: () => { window.open(repo.url, '_blank'); onClose() },
    })),
  ]

  // Filter
  const filtered = query
    ? items.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 12)
    : items.slice(0, 8)

  // Clamp selected index
  const safeIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1))

  // Keyboard
  useEffect(() => {
    if (!isOpen) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && filtered[safeIdx]) { e.preventDefault(); filtered[safeIdx]!.action() }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, filtered, safeIdx])

  if (!isOpen) return null

  const iconMap = {
    pr:    <svg className="w-4 h-4 text-info" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>,
    issue: <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    repo:  <svg className="w-4 h-4 text-purple-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>,
    nav:   <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>,
    action:<svg className="w-4 h-4 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>,
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog */}
      <div className="relative w-full max-w-lg bg-bg-card border border-border-default rounded-xl shadow-2xl overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border-default">
          <svg className="w-5 h-5 text-text-tertiary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIdx(0) }}
            placeholder="Search PRs, issues, repos..."
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary outline-none"
          />
          <kbd className="text-xs text-text-tertiary bg-bg-card-hover px-1.5 py-0.5 rounded border border-border-default font-mono">esc</kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.map((item, i) => (
            <button
              key={item.id}
              onClick={item.action}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors duration-75 ${
                i === safeIdx ? 'bg-accent/10 border-l-[3px] border-l-accent' : 'border-l-[3px] border-l-transparent hover:bg-bg-card-hover'
              }`}
            >
              {iconMap[item.icon]}
              <div className="min-w-0 flex-1">
                <div className="text-sm text-text-primary truncate">{item.title}</div>
                <div className="text-xs text-text-tertiary truncate">{item.subtitle}</div>
              </div>
              {item.icon === 'pr' && <span className="text-xs text-text-tertiary flex-shrink-0">PR</span>}
              {item.icon === 'issue' && <span className="text-xs text-text-tertiary flex-shrink-0">Issue</span>}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-text-tertiary">
              No results for "{query}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-4 px-4 py-2 border-t border-border-default text-xs text-text-tertiary">
          <span className="flex items-center gap-1"><kbd className="px-1 rounded bg-bg-card-hover border border-border-default font-mono">↑↓</kbd> navigate</span>
          <span className="flex items-center gap-1"><kbd className="px-1 rounded bg-bg-card-hover border border-border-default font-mono">↵</kbd> open</span>
          <span className="flex items-center gap-1"><kbd className="px-1 rounded bg-bg-card-hover border border-border-default font-mono">esc</kbd> close</span>
          <Logo size={14} className="ml-auto opacity-40" />
        </div>
      </div>
    </div>
  )
}
