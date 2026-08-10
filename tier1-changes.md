# Tier 1 — Quick Wins: Changes

## Branch: `revamp/tier1-quick-wins`

### 1. Command Palette (Cmd+K / Ctrl+K)

Press Cmd+K (Mac) or Ctrl+K (Win/Linux) to open a search palette that finds:
- Navigation: Dashboard, Focus
- Actions: Refresh data
- All open PRs (authored + review-requested)
- All assigned issues
- All repos

Keyboard controls: arrow keys to navigate, Enter to open, Escape to close, type to filter. Works from anywhere in the app.

**Files:**
- `client/src/components/CommandPalette.tsx` — new component (172 lines)
- `client/src/pages/DashboardLayout.tsx` — integrated palette + shortcuts

### 2. Keyboard Shortcuts

Single-key shortcuts (when not typing in an input):
- `D` → navigate to Dashboard
- `F` → navigate to Focus
- `R` → refresh all data
- `Cmd/Ctrl + K` → toggle command palette

Shortcut hints shown next to each sidebar item.

### 3. PR Review Queue

New section on the dashboard that shows review-requested PRs sorted by oldest-first (the ones that have been waiting longest). Each PR shows:
- Repo badge
- PR title
- Wait time badge (green < 1 day, yellow 1-3 days, red 3+ days)

Only shows when there are PRs waiting for review. New endpoint: `GET /api/review-queue` (60s TTL cache).

**Files:**
- `server/src/services/github.ts` — added `getReviewQueue()`
- `server/src/routes/api.ts` — added `/api/review-queue` route + cache bust
- `client/src/pages/Dashboard.tsx` — added review queue section

### 4. Notifications Panel

Bell icon in the sidebar header with unread badge count. Click to open dropdown with latest GitHub notifications:
- Review requests (purple icon)
- @mentions (blue icon)
- Assignments (green icon)
- Other notifications

Refreshes every 60 seconds. Click a notification to open it on GitHub. New endpoint: `GET /api/notifications` (60s TTL cache).

**Files:**
- `server/src/services/github.ts` — added `getNotifications()`
- `server/src/routes/api.ts` — added `/api/notifications` route + cache bust
- `client/src/components/NotificationsPanel.tsx` — new component (123 lines)
- `client/src/pages/DashboardLayout.tsx` — integrated bell icon

### 5. Empty State Illustrations

Replaced plain text empty states with icon + styled text in all panels. Panels with empty states:
- PRs: "👌 No open pull requests"
- Issues: "☑ No assigned issues"
- CI: "No CI data available" with subtle styling
- Focus "All clear": green checkmark circle (already done in Phase 5)
- Notifications: "🔔 No notifications"

### Backend Changes
- `server/src/services/github.ts` — 2 new exported functions
- `server/src/routes/api.ts` — 2 new endpoints, 2 new cache keys in refresh
- Cache TTL for notifications: 60s, review-queue: 120s (default)

### Type Changes
- `client/src/types.ts` — added `Notification` and `ReviewQueuePR` interfaces

### All Files Changed (7 files)
| File | Action |
|------|--------|
| `server/src/services/github.ts` | Added 2 functions |
| `server/src/routes/api.ts` | Added 2 endpoints, updated cache bust |
| `client/src/types.ts` | Added 2 interfaces |
| `client/src/components/CommandPalette.tsx` | **New** |
| `client/src/components/NotificationsPanel.tsx` | **New** |
| `client/src/pages/DashboardLayout.tsx` | Rewired with shortcuts, palette, bell |
| `client/src/pages/Dashboard.tsx` | Added review queue section |
