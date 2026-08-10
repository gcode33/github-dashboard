# Spec: GitHub Dashboard Revamp

## Summary

A private, GitHub-authenticated dashboard that consolidates open PRs, assigned issues, CI statuses, and repo stats into a single dark-themed view with sidebar navigation. The UI revamp adds a **Focus** tab (daily triage: failing CI + stale PRs), **PR staleness indicators** (color-coded age dots), a **language breakdown bar** across all repos, a **stat row** at the top, and a **sidebar layout** replacing the current top-header. The existing auth layer (OAuth via Passport + session cookies) and API data pipeline (Octokit + 2-min server cache) are retained and extended.

---

## What Already Exists (Unchanged)

| Layer | Component | Notes |
|-------|-----------|-------|
| Auth | GitHub OAuth (`passport-github`), scopes `read:user`, `repo` | No change |
| Auth | Session store (SQLite via `connect-sqlite3`), httpOnly cookies, 7-day expiry | No change |
| DB | Prisma + SQLite: `User` (githubId, username, avatarUrl, accessToken) + `Session` | No schema changes needed |
| API | `GET /api/prs` — authored + review-requested | Modified: add `staleness` field |
| API | `GET /api/issues` — assigned open issues | Unchanged |
| API | `GET /api/ci` — latest workflow run per repo | Unchanged (client enhancements only) |
| API | `GET /api/repos` — name, stars, forks, language, pushed-at | Modified: return all repos, not just top 8 |
| API | `POST /api/refresh` — manual cache bust | Modified: bust new cache keys |
| Server | node-cache, 2-min TTL, per-user keys (`prs:{id}`, etc.) | Pattern extended to new endpoints |
| Client | React 19, Vite 8, Tailwind v4, TanStack Query, React Router 7 | No dependency changes |
| Client | Login page | Unchanged |

---

## Pre-existing Issues (from code audit)

Issues found in the current codebase that should be fixed as part of the revamp.

### High — Must fix

| # | Issue | Location | Fix |
|---|-------|----------|-----|
| H1 | OAuth scope `repo` grants full read/write to all repos | `server/src/routes/auth.ts:8` | Switch to `['read:user', 'public_repo']` or document as intentional |
| H2 | No error states in UI — failed queries render blank panels | `client/src/pages/Dashboard.tsx` | Add per-panel error states + rate-limit toast |
| H3 | Port mismatch: `CLIENT_URL=5174` but Vite is on `5173` | `server/.env` + `vite.config.ts` | Align both to `5173` |
| H4 | Dynamic `require()` in ES module — breaks production builds | `server/src/routes/api.ts:58` | Change to static `import { cache }` at top of file |

### Medium — Should fix

| # | Issue | Location | Fix |
|---|-------|----------|-----|
| M1 | Type interfaces duplicated across 6 files instead of importing from `types.ts` | `App.tsx`, `Dashboard.tsx`, all 4 panel components | Replace inline interfaces with imports from `types.ts` |
| M2 | Dead CSS boilerplate (185 lines) from Vite template | `client/src/App.css` | Delete unused styles |
| M3 | HTML `<title>client</title>` | `client/index.html:7` | Change to `GitHub Dashboard` |
| M4 | `window.location.href` causes full page reload on logout | `client/src/pages/Dashboard.tsx:26` | Use `useNavigate()` |
| M5 | Individual `.refetch()` calls don't scale with more queries | `client/src/pages/Dashboard.tsx:31-34` | Use `queryClient.invalidateQueries()` |

### Low — Optional

| # | Issue | Location | Fix |
|---|-------|----------|-----|
| L1 | Server port 3001 hardcoded | `server/src/index.ts:43` | `process.env.PORT ?? 3001` |
| L2 | No security headers (Helmet/CSP) | `server/src/index.ts` | Add Helmet middleware |
| L3 | Passport types are `any` | `server/src/auth/passport.ts:9` | Use `passport-github` types |

---

## Requirements

### Functional

- **R1 — Sidebar layout**: Fixed left sidebar (240px) on desktop, collapses to bottom nav bar on mobile (<768px). Contains: user avatar, username, nav links (Focus, Dashboard), logout button. Content area scrolls independently. Existing top header is removed.

- **R2 — Focus tab** (`/focus`): A triage view surfacing only actionable items:
  - **Failing CI**: workflows where `conclusion === 'failure'`, showing repo name, branch, time since failure, link to the failed run.
  - **Stale PRs**: PRs with `updated_at` ≥ 7 days old (no recent activity).
  - If both lists are empty, display a green "All clear" empty state with a checkmark.
  - Sourced from a single `GET /api/focus` endpoint.

- **R3 — PR staleness indicators**: Every PR card gets a colored dot based on `updated_at`:
  - **Green** (< 2 days, "fresh"), **Yellow** (2–7 days, "aging"), **Red** (7+ days, "stale"). Staleness string computed server-side and included in `GET /api/prs` response.

- **R4 — Language breakdown bar**: Horizontal stacked bar showing proportional language split across all user repos. Each segment colored by GitHub's language color, width proportional to repo count. A legend below shows language name + count + percentage. Data from `GET /api/languages`.

- **R5 — Stat row**: Four summary cards at the top of the dashboard:
  - **Open PRs** (count of authored + review-requested)
  - **Assigned Issues** (count)
  - **CI Failures** (count of `conclusion === 'failure'`)
  - **Languages** (distinct language count)
  - Each card: large number + lowercase label. Data aggregated client-side from existing queries.

- **R6 — Activity heatmap**: GitHub-style contribution grid rendering the last 52 weeks of daily commit counts. Uses the GraphQL `contributionsCollection` query. Client renders a grid of colored squares using GitHub's own color values.

- **R7 — CI panel enhancements**: Each CI row shows branch name prominently, time since last update, and the entire row is a link to the run. Failed runs get a subtle red-tinted row background.

### Non-Functional

- **N1**: Dark-only Tailwind v4 palette. Cards: `bg-gray-900 border-gray-800`. Background: `bg-gray-950`. Text: white/gray-300/gray-400/gray-500.
- **N2**: All new endpoints follow the existing `cached()` pattern with per-user keys and 2-min TTL.
- **N3**: Staleness, language aggregation, and focus filtering computed server-side. Client receives ready-to-render data.
- **N4**: TanStack Query with existing 5-min refetch, 2-min staleTime. The new `focus`, `languages`, and `activity` queries share this config.
- **N5**: Responsive: sidebar → bottom nav on mobile. Dashboard grid collapses to single column on narrow screens (existing behavior).

---

## Design

### Data Model

**No schema changes.** No new tables or fields in Prisma. All new data is derived at query time from the GitHub API.

### API / Interfaces

#### New endpoints

| Method | Path | Auth | Cache Key | Description |
|--------|------|------|-----------|-------------|
| `GET` | `/api/focus` | Required | `focus:{userId}` | Returns `{ failingCI: CIStatus[], stalePRs: PullRequest[] }` |
| `GET` | `/api/languages` | Required | `languages:{userId}` | Returns `{ languages: { name, color, count, percentage }[], totalRepos: number }` |
| `GET` | `/api/activity` | Required | `activity:{userId}` | Returns GitHub contribution calendar weeks array (10-min TTL) |

#### Modified endpoints

| Method | Path | Change |
|--------|------|--------|
| `GET` | `/api/prs` | Each PR object gains `staleness: "fresh" \| "aging" \| "stale"` |
| `GET` | `/api/repos` | Return all user repos (not capped at 8). Still sorted by `pushed`. |
| `POST` | `/api/refresh` | Also busts `focus:{id}`, `languages:{id}`, `activity:{id}` |

#### `/api/activity` — GraphQL query

```
query($username: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $username) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            color
          }
        }
      }
    }
  }
}
```

Uses `octokit.graphql()`. `from` = 52 weeks ago, `to` = today. Cached 10 minutes (slow-changing data).

#### Language color map

Static `server/src/lib/language-colors.json` mapping language name → hex color. Unknown languages fall back to `#8b8b8b`.

### Component Tree (Client)

```
App
├── Login                    (unchanged)
└── DashboardLayout          (NEW — sidebar shell)
    ├── Sidebar / BottomNav  (NEW)
    │   ├── UserInfo (avatar + username)
    │   ├── NavLink: "Dashboard" → /
    │   ├── NavLink: "Focus" → /focus
    │   └── LogoutButton + RefreshButton
    └── <Outlet>
        ├── route "/"
        │   └── DashboardPage
        │       ├── StatRow (4 cards)
        │       ├── ActivityHeatmap
        │       ├── LanguageBar
        │       └── PanelGrid (2×2)
        │           ├── PRsPanel (enhanced w/ staleness dots)
        │           ├── IssuesPanel
        │           ├── CIPanel (enhanced w/ branch + row links)
        │           └── ReposPanel
        └── route "/focus"
            └── FocusPage
                ├── FailingCISection
                ├── StalePRsSection
                └── AllClear (conditional)
```

### Flow

1. **Login**: User hits `/` → unauthenticated → `/login` → GitHub OAuth → `/dashboard`.
2. **Dashboard load**: 6 parallel queries: `prs`, `issues`, `ci`, `repos`, `languages`, `activity`. Stat row derived from query data (no extra fetch). Language bar from `languages`. Heatmap from `activity`.
3. **Focus**: Click "Focus" → `/focus` → `focus` query fires → renders sections or "All clear."
4. **Refresh**: Button in sidebar → `POST /api/refresh` → `queryClient.invalidateQueries()` → all 6 queries refetch.
5. **Auto-refresh**: Every 5 min via TanStack Query `refetchInterval`.
6. **Logout**: `POST /auth/logout` → session destroyed → redirect `/login`.

---

## Edge Cases

- **Empty account / no repos**: Stat row shows zeros. Language bar/heatmap show empty states (grey placeholder). Focus tab shows "All clear."
- **Repos with Actions disabled**: Already handled — CI fetch catches errors gracefully.
- **GitHub API rate limit**: Detect 429 responses server-side and return structured error `{ error: "rate_limited", retryAfter: seconds }`. Client shows a toast. Applies across all endpoints.
- **Focus partial failure**: If CI fetch succeeds but PR search fails, render CI section normally + error state for PR section.
- **Staleness boundaries**: PR at exactly 2 days → yellow ("aging"). At exactly 7 days → red ("stale").
- **User with org repos**: Update repo queries to use `affiliation: 'owner,collaborator,organization_member'` to include organization repos.
- **No contributions in 52 weeks**: Heatmap renders all-empty grid (visual confirmation it's working).
- **Language not in color map**: Renders with fallback gray (`#8b8b8b`).

---

## Dependencies & Risks

| Dependency | Risk | Mitigation |
|------------|------|------------|
| GitHub GraphQL API (for heatmap) | New API surface | Use `octokit.graphql()` — no new package needed. Rate limit: 5,000 points/hr, this is 1 point. |
| `language-colors.json` static map | New languages won't have colors | Fallback to `#8b8b8b` (gray). Acceptable UX. |
| Repo API pagination limit | Users with >100 repos miss data | Cap at 100 repos for MVP. Document the limit. |
| CI query duplication | `/api/focus` and `/api/ci` both fetch CI | Extract shared CI-fetching function. |

---

## Acceptance Criteria

### Pre-existing fixes (must pass before revamp build)

- [ ] **H1**: OAuth scope reduced to `['read:user', 'public_repo']` (or intentional `repo` documented)
- [ ] **H2**: Failed API queries show error states in each panel + rate-limit toast
- [ ] **H3**: `CLIENT_URL` in `.env` matches Vite port (both 5173)
- [ ] **H4**: Dynamic `require('../lib/cache')` replaced with static `import { cache }`
- [ ] **M1**: All duplicate type interfaces replaced with imports from `types.ts`
- [ ] **M2**: Dead CSS in `App.css` removed
- [ ] **M3**: HTML title changed to `GitHub Dashboard`
- [ ] **M4**: Logout uses `useNavigate()` instead of `window.location.href`
- [ ] **M5**: Refresh uses `queryClient.invalidateQueries()` instead of individual `.refetch()`

### New features

- [ ] Login flow unchanged — no regression.
- [ ] Sidebar renders on all authenticated routes: avatar, username, nav, logout.
- [ ] Sidebar collapses to bottom nav on screens < 768px.
- [ ] `/` (Dashboard) shows: stat row (4 cards with correct counts), language bar (proportional, correct colors), activity heatmap (52-week grid), 2×2 panel grid.
- [ ] PR cards show green/yellow/red dots matching staleness thresholds.
- [ ] CI rows show branch name, link to run. Failed rows have red-tinted background.
- [ ] `/focus` shows failing CI runs and stale PRs, or "All clear" if none.
- [ ] "Refresh" busts all caches and refetches all 6 queries.
- [ ] Logout destroys session, redirects to `/login`.
- [ ] Unauthenticated users redirected from `/dashboard` and `/focus` to `/login`.
- [ ] New endpoints follow `cached()` pattern, bustable via `/api/refresh`.
- [ ] Rate limit errors surface a user-facing message, not a blank screen.
