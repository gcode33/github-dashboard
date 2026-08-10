# Tier 3 — Game-Changers: Changes

## Branch: `revamp/tier3-game-changers`

### 1. Contribution Insights

New "Coding Patterns" panel on the dashboard showing:
- Total commits this year
- Current streak (consecutive days with commits)
- Best day (which day you commit most)
- Day-of-week bar chart with color intensity

Uses GitHub GraphQL `contributionsCollection` with `weekday` data.

**New endpoint:** `GET /api/insights` (600s TTL)

### 2. Team / Organization View

New page at `/team` showing open PRs across all your organizations:
- Organization badges at the top
- Total open PR count
- PRs grouped by author with individual PR cards (repo + title + age)
- Shows which team members have the most open work

Works for users who belong to GitHub organizations. Uses `orgs.listForAuthenticatedUser` + per-org repo listing.

**New endpoint:** `GET /api/team` (120s TTL)

### 3. Sidebar + Shortcut Updates

- **Team** nav link added to sidebar (users icon) with `T` keyboard shortcut
- `T` key now navigates to `/team`

### Backend Changes
- `server/src/services/github.ts` — added `getInsights()`, `getTeamData()`
- `server/src/routes/api.ts` — 2 new endpoints, 2 new cache keys

### Type Changes
- `client/src/types.ts` — `InsightsData`, `DayBreakdown`, `TeamData`, `TeamMember`

### All Files Changed (8 files)

| File | Action |
|------|--------|
| `server/src/services/github.ts` | +2 functions |
| `server/src/routes/api.ts` | +2 endpoints, +2 cache keys |
| `client/src/types.ts` | +4 interfaces |
| `client/src/components/ContributionInsights.tsx` | **New** — day-of-week chart |
| `client/src/pages/TeamPage.tsx` | **New** — org team view |
| `client/src/App.tsx` | +Team route |
| `client/src/pages/DashboardLayout.tsx` | +Team nav, +T shortcut |
| `client/src/pages/Dashboard.tsx` | +ContributionInsights |
