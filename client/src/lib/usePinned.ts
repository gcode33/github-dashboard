import { useState, useCallback } from 'react'
import type { PinnedItem } from '../types'

const STORAGE_KEY = 'gh-dashboard-pinned'

function loadPinned(): PinnedItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch { return [] }
}

function savePinned(items: PinnedItem[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function usePinned() {
  const [pinned, setPinned] = useState<PinnedItem[]>(loadPinned)

  const isPinned = useCallback((id: string) => pinned.some(p => p.id === id), [pinned])

  const togglePin = useCallback((item: PinnedItem) => {
    setPinned(prev => {
      const exists = prev.some(p => p.id === item.id)
      const next = exists ? prev.filter(p => p.id !== item.id) : [...prev, item]
      savePinned(next)
      return next
    })
  }, [])

  return { pinned, isPinned, togglePin }
}
