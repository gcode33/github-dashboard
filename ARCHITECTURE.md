# GitHub Dashboard — Architecture & Wiring

## What This Project Is

A private, GitHub-authenticated personal dashboard that pulls your open PRs, assigned issues, repo stats, CI statuses, and contribution data into one unified dark-mode view. It replaces the morning ritual of juggling a dozen GitHub tabs with a single page that surfaces what actually needs your attention.

**The core insight:** GitHub gives you data. This dashboard gives you *context* — staleness indicators, urgency sorting, cross-repo aggregation, and a daily triage view that GitHub simply doesn't have.

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Client** | React 19 + TypeScript 6 | UI layer, strict typing |
| **Bundler** | Vite 8 | Fast dev server, HMR, proxy to backend |
| **Styling** | Tailwind CSS v4 | Utility-first, custom design tokens via `@theme` |
| **Data fetching** | TanStack Query (React Query) v5 | Caching, refetching, stale-while-revalidate |
| **Routing** | React Router 7 | Client-side routing, layout routes with `<Outlet>` |
| **Dates** | date-fns v4 | Tree-shakeable date formatting |
| **HTTP client** | Axios | Cookie-based auth with `withCredentials` |
| **Server** | Express 5 + TypeScript 6 | API layer, session management |
| **Auth** | Passport.js + passport-github | GitHub OAuth 2.0 flow |
| **Session store** | connect-sqlite3 | SQLite-backed sessions (no Redis needed) |
| **Database** | Prisma + SQLite | User persistence, access token storage |
| **GitHub API** | Octokit (@octokit/rest) | REST + GraphQL client, auto-paginated |
| **Caching** | node-cache | In-memory TTL cache per user, 2-min default |

---

## How Data Flows

### Authentication Flow

```
Browser                    Server                     GitHub
  │                          │                          │
  │  GET /auth/github        │                          │
  │ ───────────────────────► │                          │
  │                          │  Redirect to GitHub OAuth│
  │ ◄─────────────────────── │ ───────────────────────► │
  │                          │                          │
  │  User approves scopes    │                          │
  │ ──────────────────────────────────────────────────► │
  │                          │                          │
  │                          │  GitHub callback + code  │
  │                          │ ◄─────────────────────── │
  │                          │                          │
  │                          │  Exchange code for token │
  │                          │ ───────────────────────► │
  │                          │ ◄── access_token ─────── │
  │                          │                          │
  │                          │  Upsert user in SQLite   │
  │                          │  (githubId, username,    │
  │                          │   avatarUrl, accessToken)│
  │                          │                          │
  │  Set-Cookie: session     │                          │
  │ ◄─────────────────────── │                          │
  │                          │                          │
  │  Redirect to /dashboard  │                          │
  │ ◄─────────────────────── │                          │
```

**Key detail:** The GitHub access token is stored in the `User` table, never sent to the client. The cookie only contains a session ID. The server looks up the user → fetches their token → calls GitHub on their behalf. This means the token is scoped (`read:user`, `repo`) and never exposed to browser JavaScript.

### API Data Flow (Dashboard Load)

```
Browser                    Server                     GitHub
  │                          │                          │
  │  GET /api/prs            │                          │
  │  GET /api/issues         │                          │
  │  GET /api/ci             │   (6 parallel requests)  │
  │  GET /api/repos          │                          │
  │  GET /api/languages      │                          │
  │  GET /api/activity       │                          │
  │ ───────────────────────► │                          │
  │                          │                          │
  │                          │  Check node-cache        │
  │                          │  (key: prs:{userId})     │
  │                          │                          │
  │                          │  Cache MISS →            │
  │                          │  octokit.rest.search...  │
  │                          │ ───────────────────────► │
  │                          │ ◄── PR data ─────────── │
  │                          │                          │
  │                          │  Store in cache (120s)   │
  │                          │                          │
  │ ◄── JSON ────────────── │                          │
  │                          │                          │
  │  TanStack Query caches   │                          │
  │  client-side (5min stale)│                          │
```

**Caching is two-layered:**
1. **Server cache** (node-cache): Per-user keys with 2-min TTL. Prevents redundant GitHub API calls when multiple browser tabs are open or when rapidly refreshing.
2. **Client cache** (TanStack Query): 2-min stale time, 5-min refetch. Prevents re-fetching when navigating between pages in the SPA.

### Cache Busting

`POST /api/refresh` deletes all server cache keys for the user. The client then calls `queryClient.invalidateQueries()` to refetch everything fresh. The Refresh button, `R` keyboard shortcut, and Cmd+K "Refresh data" command all trigger this flow.

---

## Project Structure

```
github-dashboard/
├── package.json              # Root: `pnpm dev` runs both servers
├── spec.md                   # Full technical spec
├── spec-ui.md                # UI design system spec
├── roadmap.md                # Feature roadmap (18 features, 4 tiers)
├── tier1-changes.md          # Tier 1 changelog
├── tier2-changes.md          # Tier 2 changelog
├── tier3-changes.md          # Tier 3 changelog
├── tier4-changes.md          # Tier 4 changelog
│
├── server/
│   ├── src/
│   │   ├── index.ts          # Express app setup, middleware, routes
│   │   ├── auth/
│   │   │   └── passport.ts   # GitHub OAuth strategy, serialize/deserialize
│   │   ├── routes/
│   │   │   ├── auth.ts       # /auth/github, /auth/github/callback, /auth/me, /auth/logout
│   │   │   ├── api.ts        # All /api/* data endpoints
│   │   │   └── share.ts      # /api/share (create share link), /api/shared/:token
│   │   ├── services/
│   │   │   └── github.ts     # Business logic: all GitHub API calls, staleness, aggregation
│   │   ├── middleware/
│   │   │   └── requireAuth.ts # req.isAuthenticated() guard
│   │   ├── lib/
│   │   │   ├── octokit.ts    # Creates Octokit instance with user's access token
│   │   │   ├── cache.ts      # node-cache wrapper (cached() helper)
│   │   │   ├── prisma.ts     # Prisma client singleton
│   │   │   └── language-colors.json  # 50-language → hex color map
│   │   └── types/            # TypeScript ambient declarations
│   └── prisma/
│       ├── schema.prisma     # User + Session models
│       └── migrations/       # SQLite migrations
│
├── client/
│   ├── src/
│   │   ├── main.tsx          # React entry, QueryClient + Router providers
│   │   ├── App.tsx           # Route definitions, auth gate
│   │   ├── index.css         # Tailwind v4 @theme tokens, animations, base styles
│   │   ├── types.ts          # All shared TypeScript interfaces
│   │   ├── lib/
│   │   │   ├── api.ts        # Axios instance (withCredentials, base URL)
│   │   │   ├── usePinned.ts  # localStorage-backed pinning hook
│   │   │   └── useLayout.ts  # localStorage-backed panel visibility hook
│   │   ├── pages/
│   │   │   ├── Login.tsx            # OAuth login card
│   │   │   ├── DashboardLayout.tsx  # Sidebar + bottom nav shell
│   │   │   ├── Dashboard.tsx        # Main dashboard page (all panels)
│   │   │   ├── FocusPage.tsx        # Daily triage view
│   │   │   ├── TeamPage.tsx         # Org-wide PR view
│   │   │   └── SharedPage.tsx       # Public share link viewer
│   │   └── components/
│   │       ├── CommandPalette.tsx      # Cmd+K search modal
│   │       ├── NotificationsPanel.tsx  # Bell icon + dropdown
│   │       ├── RateLimitMonitor.tsx    # Sidebar API quota bar
│   │       ├── CustomizePanel.tsx     # Widget toggle dropdown
│   │       ├── PinnedSection.tsx      # Pinned items + PinButton
│   │       ├── ShareButton.tsx        # Share link + standup export
│   │       ├── StatRow.tsx            # 4 summary cards
│   │       ├── ActivityHeatmap.tsx    # 52-week grid + monthly drill-down
│   │       ├── LanguageBar.tsx        # Proportional bar + expandable pills
│   │       ├── ContributionInsights.tsx # Day-of-week chart + streaks
│   │       ├── ReleaseFeed.tsx        # Latest releases panel
│   │       ├── ReviewAnalyticsPanel.tsx # PRs reviewed/merged metrics
│   │       ├── PRsPanel.tsx           # Authored + review-requested PRs
│   │       ├── IssuesPanel.tsx        # Assigned issues
│   │       ├── CIPanel.tsx            # CI status + 5-run sparklines
│   │       ├── ReposPanel.tsx         # Compact repo list
│   │       ├── Logo.tsx               # SVG bar-chart logo
│   │       └── Skeleton.tsx           # Shimmer loading placeholders
│   └── public/
│       └── favicon.svg       # Custom bar-chart favicon
```

---

## Special Features — How They Work

### PR Staleness Indicators

Each PR's `updated_at` timestamp is compared against `Date.now()` server-side in the `staleness()` function in `github.ts`. The calculation is:

```
days = (now - updated_at) / (1000 * 60 * 60 * 24)
< 2 days → "fresh" (green dot)
2-7 days → "aging" (yellow dot)  
7+ days → "stale" (red dot)
```

The staleness string is attached to every PR object in the `/api/prs` response and rendered as a 12px colored dot in `PRsPanel.tsx`.

### Focus Tab (Daily Triage)

The `/api/focus` endpoint does two things in parallel:
1. Reuses the shared `fetchCIStatuses()` helper, then filters for `status === 'failure'`
2. Searches for authored + review-requested PRs, filters for `staleness === 'stale'` (7+ days), and de-duplicates by PR ID

The Focus page renders a **conditional hero**: green checkmark + "All clear" when both lists are empty, or an amber warning triangle with "X items need your attention" when there's work to do.

### Activity Heatmap

Uses GitHub's **GraphQL API** via `octokit.graphql()`:

```graphql
query($username: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $username) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount color weekday } }
      }
    }
  }
}
```

GitHub returns per-day counts with their own hex color values (`#ebedf0`, `#9be9a8`, etc.). These map to Tailwind classes for rendering. The heatmap is cached server-side for 10 minutes since contribution data changes slowly.

The **monthly drill-down** (clicking a month label) computes:
- Total contributions in that month
- Active days count
- Average per active day
- Best day of the week (by contribution count)
- Most active single day
- Mini day-of-week bar chart for just that month

When a month is selected, all other months dim to 25% opacity.

### CI Sparklines

The shared `fetchCIStatuses()` function was upgraded from fetching 1 workflow run per repo to fetching **5 runs**. Each CI row in `CIPanel.tsx` renders a row of 5 colored dots (2px each): green = success, red = failure, gray = cancelled/pending. You can scan across repos and instantly spot if a failure is a one-off build hiccup or a persistent problem.

### Review Queue

The `/api/review-queue` endpoint searches for `is:pr is:open review-requested:{username}`, sorted by `created` ascending — meaning the PRs that have been waiting longest appear first. Each PR gets a `waitingDays` field computed from `created_at`. Cards show urgency badges: green (< 1 day), yellow (1-3 days), red (3+ days).

### Command Palette (Cmd+K)

A full-search modal that indexes all loaded data (PRs, issues, repos) plus navigation and actions. Built as an overlay with keyboard navigation (arrow keys + Enter). Searches by title and subtitle with substring matching. The palette reads from TanStack Query's cache via `queryClient.getQueryData()`, so it always has the latest loaded data without extra API calls.

### Code Review Analytics

Uses GitHub's search API with special qualifiers:
- `reviewed-by:{username}` — PRs you've reviewed
- `is:merged author:{username}` — PRs you authored that were merged

Both scoped to the last 30 days. Results are cached for 5 minutes. Displayed as a "Your Impact" panel with two stat cards.

### Share Links

`POST /api/share` creates an in-memory token mapping to a snapshot of the user's stats (open PR count, issues, CI failures). Tokens expire after 24 hours. `GET /api/shared/:token` serves the snapshot **without authentication** — anyone with the link can see it. A `SharedPage.tsx` renders a clean card with the stats.

### Notification Bell

`GET /api/notifications` calls `octokit.rest.activity.listNotificationsForAuthenticatedUser()` every 60 seconds. Results are mapped to a clean format (subject title, reason, repository, URL). The bell icon shows an unread badge count. The dropdown categorizes notifications by reason: review_requested (purple), mention (blue), assign (green), other (gray). Clicking a notification opens it on GitHub.

### Contribution Insights

A second GraphQL query (`getInsights`) returns per-day contribution counts including the `weekday` field. Server-side aggregation computes:
- Day-of-week totals across the full year
- Best day (most commits)
- Current streak (consecutive days with contributions counting backwards from today)

Rendered as a bar chart with the best day highlighted in bright green.

### Pinned Items

The `usePinned` hook stores an array of `PinnedItem` objects in localStorage. A `PinButton` component (star icon) appears on hover on PR cards. Clicking it toggles the item in localStorage. A `PinnedSection` at the top of the dashboard renders all pinned items with type badges (PR/ISSUE/REPO) and unfollow buttons.

### Customizable Layout

The `useLayout` hook stores a `LayoutConfig` object in localStorage with 10 boolean toggles (one per panel). A gear icon in the dashboard header opens a `CustomizePanel` dropdown with checkboxes. Each panel in `Dashboard.tsx` is conditionally rendered: `{config.showPRs && <PRsPanel />}`. Changes persist across sessions.

---

## Keyboard Shortcuts

Single-key shortcuts registered via a `keydown` event listener in `DashboardLayout`:

| Key | Action |
|-----|--------|
| `D` | Navigate to Dashboard |
| `F` | Navigate to Focus |
| `T` | Navigate to Team |
| `R` | Refresh all data |
| `Cmd/Ctrl + K` | Open command palette |
| `Esc` | Close command palette |
| `↑↓` | Navigate command palette results |
| `Enter` | Select command palette item |

Shortcuts are only active when not typing in an input/textarea/select.

---

## Design System

Tailwind v4's `@theme` directive in `index.css` defines 15 custom color tokens matching GitHub's dark mode palette:

```
bg-root:        #0d1117   (page background)
bg-card:        #161b22   (panel backgrounds)
bg-card-hover:  #1c2128   (hover state)
border-default: #30363d   (card borders)
border-accent:  #238636   (active borders, GitHub green)
accent:         #238636   (primary accent)
success:        #3fb950   (passing CI, fresh PRs)
warning:        #d29922   (aging PRs)
danger:         #f85149   (failing CI, stale PRs)
info:           #58a6ff   (links, PR panel)
```

These are used as Tailwind utility classes: `bg-bg-card`, `text-text-secondary`, `border-accent`, etc.

Panels have colored **left-border accents** (4px `border-l-4`):
- PRs: blue (`border-l-info`)
- Issues: green (`border-l-success`)
- CI: amber (`border-l-warning`)
- Repos: purple (`border-l-purple-accent`)

Loading states use a **shimmer skeleton** pattern: a CSS gradient animation that sweeps across placeholder bars. This is cleaner than "Loading..." text.

---

## API Endpoint Reference

### Auth (no cache)
| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/auth/github` | Start OAuth flow |
| `GET` | `/auth/github/callback` | OAuth callback |
| `GET` | `/auth/me` | Current user (no token) |
| `POST` | `/auth/logout` | Destroy session |

### Data (all require auth unless noted)
| Method | Path | Cache TTL | Description |
|--------|------|-----------|-------------|
| `GET` | `/api/prs` | 120s | Authored + review-requested PRs with staleness |
| `GET` | `/api/issues` | 120s | Assigned open issues |
| `GET` | `/api/ci` | 120s | Latest CI status per repo + 5-run sparkline |
| `GET` | `/api/repos` | 120s | All repos (100 max) with language, stars |
| `GET` | `/api/focus` | 120s | Failing CI + stale PRs for triage |
| `GET` | `/api/languages` | 120s | Language breakdown with colors + percentages |
| `GET` | `/api/activity` | 600s | 52-week contribution grid (GraphQL) |
| `GET` | `/api/notifications` | 60s | GitHub notifications (unread) |
| `GET` | `/api/review-queue` | 120s | Review-requested PRs sorted by wait time |
| `GET` | `/api/rate-limit` | 30s | GitHub API quota remaining |
| `GET` | `/api/releases` | 120s | Latest releases across repos |
| `GET` | `/api/review-analytics` | 300s | PRs reviewed + merged (30-day) |
| `GET` | `/api/insights` | 600s | Contribution patterns (GraphQL) |
| `GET` | `/api/team` | 120s | Org-wide PRs grouped by author |
| `POST` | `/api/refresh` | — | Bust all cache keys |
| `POST` | `/api/share` | — | Create 24h share token (auth required) |
| `GET` | `/api/shared/:token` | — | View shared snapshot (**no auth**) |

---

## How to Run

```bash
# From project root — starts both server (port 3001) and client (port 5173)
pnpm dev

# Or individually:
cd server && pnpm dev    # Express API on :3001
cd client && pnpm dev    # Vite dev server on :5173 (proxies /api → :3001)
```

The Vite dev server proxies `/api` and `/auth` requests to `localhost:3001`, so the client just calls `/api/prs` without worrying about CORS or ports.

---

## Branch Architecture

```
main
  └── dev (baseline)
       └── revamp/fixes-and-features (Phase 2 fixes + Phase 3 features + UI modernization)
            ├── revamp/tier1-quick-wins (Cmd+K, shortcuts, review queue, notifications)
            ├── revamp/tier2-differentiators (rate limit, CI sparklines, releases, analytics)
            ├── revamp/tier3-game-changers (insights, team view)
            └── revamp/tier4-ambitious (customizable layout, pinned items, share links, standup)
```
