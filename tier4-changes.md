# Tier 4 — Ambitious: Changes

## Branch: `revamp/tier4-ambitious`

### 1. Customizable Dashboard

Gear icon in the top-right of the dashboard opens a dropdown with 10 toggle switches. Show/hide any panel:
- Review Queue, Your Impact, Releases, Coding Patterns
- Activity, Languages
- Pull Requests, Assigned Issues, CI Status, Recent Repos

Settings persist to localStorage. Each panel now conditionally renders based on config.

**Files:** `useLayout.ts` hook + `CustomizePanel.tsx` component

### 2. Pinned Items

Star-shaped pin button on every PR card (appears on hover). Click to pin — pinned items appear in a "Pinned" section at the top of the dashboard. Click again to unpin. Persists to localStorage.

**Files:** `PinnedSection.tsx` (section + PinButton), wired into `PRsPanel.tsx`

### 3. Share Links

Share button in the dashboard header generates a 24-hour expiring share link. Copies to clipboard. Anyone with the link sees a read-only snapshot: username, open PR count, issues count, CI failures. No auth required.

**New endpoint:** `POST /api/share` (creates token), `GET /api/shared/:token` (no auth required)

**Files:** `server/src/routes/share.ts`, `ShareButton.tsx`, `SharedPage.tsx`

### 4. Standup Export

Clipboard button copies your dashboard stats as formatted markdown:
```
## Standup — Monday, August 10
**Open PRs:** 3
**Assigned Issues:** 2
**CI Status:** 0 failing
**Reviewed (30d):** 12 PRs
**Merged (30d):** 5 PRs
### My PRs
- Fix login bug
- Add dark mode
```

Ready to paste into Slack, Notion, or anywhere.

**Files:** `StandupExport` in `ShareButton.tsx`

### All Files Changed (14 files)

| File | Action |
|------|--------|
| `server/src/routes/share.ts` | **New** — share token system |
| `server/src/index.ts` | Modified — register share routes |
| `client/src/lib/useLayout.ts` | **New** — layout config hook |
| `client/src/components/CustomizePanel.tsx` | **New** — widget toggles |
| `client/src/components/PinnedSection.tsx` | **New** — pinned items + PinButton |
| `client/src/components/ShareButton.tsx` | **New** — share + standup buttons |
| `client/src/pages/SharedPage.tsx` | **New** — public shared view |
| `client/src/App.tsx` | Modified — +shared route |
| `client/src/pages/Dashboard.tsx` | Modified — layout config, pinned, actions |
| `client/src/components/PRsPanel.tsx` | Modified — +PinButton |
