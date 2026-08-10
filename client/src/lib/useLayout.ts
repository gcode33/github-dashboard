import { useState, useCallback } from 'react'

export interface LayoutConfig {
  showReviewQueue: boolean
  showReviewAnalytics: boolean
  showReleaseFeed: boolean
  showInsights: boolean
  showHeatmap: boolean
  showLanguageBar: boolean
  showPRs: boolean
  showIssues: boolean
  showCI: boolean
  showRepos: boolean
}

const STORAGE_KEY = 'gh-dashboard-layout'

function loadLayout(): LayoutConfig {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch { return {} as LayoutConfig }
}

function saveLayout(config: LayoutConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}

const defaults: LayoutConfig = {
  showReviewQueue: true, showReviewAnalytics: true, showReleaseFeed: true,
  showInsights: true, showHeatmap: true, showLanguageBar: true,
  showPRs: true, showIssues: true, showCI: true, showRepos: true,
}

export function useLayout() {
  const [config, setConfig] = useState<LayoutConfig>(() => ({ ...defaults, ...loadLayout() }))

  const toggle = useCallback((key: keyof LayoutConfig) => {
    setConfig(prev => {
      const next = { ...prev, [key]: !prev[key] }
      saveLayout(next)
      return next
    })
  }, [])

  return { config, toggle }
}
