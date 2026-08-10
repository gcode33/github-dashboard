# Tier 2 — Differentiators: Changes

## Branch: `revamp/tier2-differentiators`

### 1. Rate Limit Monitor

Shows GitHub API quota usage in the sidebar footer. Green/amber/red bar + remaining/total count. Refreshes every 30 seconds. Alerts you before the dashboard silently breaks.

**New endpoint:** `GET /api/rate-limit` (30s TTL)

### 2. CI Sparklines

Each CI row now shows 5 colored dots representing the last 5 workflow runs per repo (green = success, red = failure, gray = cancelled/pending). You can scan across repos and instantly spot if a failure is a one-off or recurring.

**Changed:** `fetchCIStatuses` now fetches 5 runs instead of 1. New `recentRuns` field on CIStatus type.

### 3. Release Feed

New panel on the dashboard showing the latest releases across your repos. Shows:
- Repo name (monospace)
- Version tag (green accent)
- Release name
- Time since published

Links directly to the release page. Only shows when there are releases.

**New endpoint:** `GET /api/releases` (120s TTL)

### 4. Code Review Analytics

"Your Impact" panel showing your last 30 days:
- PRs reviewed (purple)
- PRs merged (green)

Uses GitHub search API with `reviewed-by:` and `author:` + `is:merged` filters.

**New endpoint:** `GET /api/review-analytics` (300s TTL)

### 5. Pinned Items (hook ready)

`usePinned` hook with localStorage persistence. Ready to wire into PR/issue/repo cards for one-click pinning. Hook provides `pinned`, `isPinned(id)`, and `togglePin(item)`.

### Backend Changes
- `server/src/services/github.ts` — modified `fetchCIStatuses` (5 runs), added `getRateLimit`, `getReleases`, `getReviewAnalytics`
- `server/src/routes/api.ts` — 3 new endpoints, 3 new cache keys

### Type Changes
- `client/src/types.ts` — `CIStatus.recentRuns`, `RateLimit`, `Release`, `ReviewAnalytics`, `PinnedItem`

### All Files Changed (12 files)

| File | Action |
|------|--------|
| `server/src/services/github.ts` | Modified fetchCIStatuses + 3 new functions |
| `server/src/routes/api.ts` | 3 new endpoints + cache keys |
| `client/src/types.ts` | 1 modified + 4 new interfaces |
| `client/src/components/RateLimitMonitor.tsx` | **New** — sidebar API meter |
| `client/src/components/ReleaseFeed.tsx` | **New** — release panel |
| `client/src/components/ReviewAnalyticsPanel.tsx` | **New** — impact metrics |
| `client/src/components/CIPanel.tsx` | Modified — sparkline dots |
| `client/src/lib/usePinned.ts` | **New** — pinning hook |
| `client/src/pages/DashboardLayout.tsx` | Modified — rate limit import + placement |
| `client/src/pages/Dashboard.tsx` | Modified — added panels |
