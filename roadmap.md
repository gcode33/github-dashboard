# Next-Level Roadmap

## What We Have vs. GitHub's Own UI

| Feature | GitHub.com | Our Dashboard | Edge |
|--------|-----------|---------------|------|
| PR list | ✅ Per-repo tabs | ✅ Unified, cross-repo | Single view across all repos |
| PR staleness | ❌ Raw timestamp | ✅ Color-coded dots | GitHub forces you to do the math |
| CI status | ✅ Per-repo Actions tab | ✅ Cross-repo, latest run only | See all failures in one place |
| Issues | ✅ Per-repo | ✅ Cross-repo filtered | No repo-hopping |
| Language breakdown | ❌ Per-repo only | ✅ Proportional bar across all repos | GitHub buries this |
| Contribution heatmap | ✅ Profile page only | ✅ On dashboard | No page switch needed |
| Daily triage (Focus) | ❌ | ✅ Failing CI + stale PRs | GitHub has nothing like this |
| Stat row | ❌ | ✅ PRs / issues / CI / languages at a glance | GitHub shows nothing aggregated |
| Dark mode | ✅ (built-in) | ✅ | Parity |
| **Gap** | | | |
| Notifications | ✅ Bell icon | ❌ | Passive — you must open the dashboard |
| Search | ✅ Global | ❌ | Can't search across your data |
| Team/Org view | ✅ Orgs | ❌ | Personal only |
| Review analytics | ❌ | ❌ | Neither has this |
| Keyboard shortcuts | ✅ Many | ❌ | No Cmd+K or hotkeys |
| Offline mode | ❌ | ❌ | Neither has this |

---

## Feature Candidates — Prioritized by Impact

### Tier 1 — Immediate High Impact, Low Effort

These make the dashboard feel like a real product, not a side project.

**1. Command Palette (Cmd+K)**
Navigate anywhere instantly. Search your PRs, issues, repos — jump to any GitHub URL without touching the mouse. Model it after Linear/Superhuman.
- Estimate: 1 day
- Why: Transforms the interaction model from passive browsing to active navigation

**2. Keyboard Shortcuts**
`R` refresh, `F` focus tab, `D` dashboard, `/` search. Power users live here.
- Estimate: 4 hours
- Why: Makes daily use frictionless

**3. PR Review Queue — Sorted by Urgency**
Currently shows PRs split by authored/review-requested. Add a "Review Queue" that sorts review-requested PRs by how long they've been waiting. Show `waiting 3 days` with a countdown feel. Red if > 3 days without review.
- Estimate: 4 hours (mostly server aggregation)
- Why: The #1 reason people open a dashboard — "what needs my review?"

**4. Notifications Panel**
Pull GitHub notifications (mentions, review requests, CI failures) into a bell icon in the sidebar. Red badge with unread count. Click to see a dropdown of recent notifications with direct links.
- Estimate: 1 day
- Why: Turns a passive dashboard into an active notification hub

**5. Empty State Illustrations**
Every empty panel currently shows plain text. Add subtle SVG illustrations — a sleeping cat for "all clear," an empty inbox for no PRs. Makes the dashboard feel designed, not coded.
- Estimate: 4 hours
- Why: Massive perception upgrade for minimal code

### Tier 2 — Differentiator Features (Medium Effort)

**6. Code Review Analytics**
Track your review velocity: PRs reviewed this week, average time-to-review, review throughput over time. A small metrics panel that makes you feel productive. Store review events in the DB.
- Estimate: 2-3 days (needs DB schema, new endpoint, chart)
- Why: No tool does this for personal GitHub use

**7. CI Mini-Sparklines**
Instead of just "last run status," show a tiny inline sparkline of the last 5 CI runs per repo. Green/red dots in a row. You can see at a glance if a failure is a one-off or systemic.
- Estimate: 1 day (fetch 5 runs instead of 1)
- Why: Context that GitHub's own CI list doesn't give

**8. Release Feed**
Show latest releases across your repos — version number, date, release notes excerpt. Great for maintainers who ship often and want to see the pulse of their projects.
- Estimate: 1 day
- Why: GitHub has no cross-repo release view

**9. Pinned / Bookmarked Items**
Let users star specific PRs, issues, or repos. They show up in a "Pinned" section at the top of the dashboard. The things you're tracking closely, always visible.
- Estimate: 1 day (needs localStorage or DB)
- Why: Personalization — makes the dashboard yours

**10. API Rate Limit Monitor**
Show current GitHub API rate limit usage in the sidebar footer: `4,892 / 5,000 remaining`. Turns yellow at 20%, red at 5%. Resets in X minutes.
- Estimate: 2 hours
- Why: Trust — users know the dashboard won't silently break

### Tier 3 — Game-Changers (Higher Effort)

**11. Team / Organization View**
If the user belongs to orgs, add a team dashboard: all open PRs across the org, who's blocking whom, team CI health. Shows review load per team member. A mini-engineering-manager dashboard.
- Estimate: 3-5 days (new endpoints, auth scopes, UI)
- Why: Expands from personal tool to team tool

**12. Daily Digest Email**
Every morning at 8am, email a summary: "3 PRs need review, 1 CI failing, 2 stale PRs." Uses a simple cron job or serverless function. One-click unsubscribe.
- Estimate: 2 days (email templating + scheduler)
- Why: Pulls users back to the dashboard daily

**13. Multi-Account Support**
Many developers have work + personal GitHub accounts. Let them switch between accounts without logging out. Store multiple tokens, switch with a dropdown.
- Estimate: 2-3 days (DB changes, auth flow changes)
- Why: Expands TAM to every developer with multiple accounts

**14. Contribution Insights Dashboard**
Beyond the heatmap: what hours do you commit most? What days? Most active repos? Longest streak? PR merge rate? Turns your GitHub activity into a personal analytics dashboard.
- Estimate: 3 days (GraphQL queries, chart library)
- Why: No tool gives you this about yourself

### Tier 4 — Ambitious (High Effort, High Reward)

**15. Custom Dashboard Layouts**
Drag-and-drop panels. Choose which widgets to show. Save layouts. Different layouts for different contexts (morning triage vs. weekly review).
- Estimate: 1 week (drag-and-drop lib, persistence, multiple layouts)
- Why: Every power user wants this

**16. Desktop App (Tauri / Electron)**
Package as a native app with system tray icon. CI failure = red tray icon. Minimize to tray. Open on startup. Feels like a real product.
- Estimate: 1 week initial setup
- Why: Higher perceived value, always-on presence

**17. Slack / Discord Integration**
Post a daily summary to a Slack channel. CI failure alerts in real-time. `/dashboard` slash command to get your stats.
- Estimate: 3 days
- Why: Meets users where they already are

**18. Public Read-Only Share Links**
Generate a shareable link that shows your dashboard (or a subset) to anyone — for standups, 1:1s, or public accountability. Read-only, no auth required, expires in 24h.
- Estimate: 2 days
- Why: Viral growth — people share their dashboards

---

## Recommended 30-Day Build Order

| Week | Features | Cumulative impact |
|------|----------|-------------------|
| **Week 1** | Command palette, keyboard shortcuts, PR review queue, notifications panel, rate limit monitor | From side project → daily tool |
| **Week 2** | Code review analytics, CI sparklines, empty state illustrations, release feed | From useful → impressive |
| **Week 3** | Pinned items, team view (MVP), daily digest email | From personal → team-ready |
| **Week 4** | Contribution insights, polish, testing, documentation | From beta → launch-ready |

---

## Quick Wins (Do These First)

If you only do 3 things from this list, do these:

1. **PR Review Queue** — the killer feature. Shows what needs your review, sorted by urgency.
2. **Command Palette (Cmd+K)** — makes the dashboard feel 10x faster.
3. **Notifications Panel** — turns passive into active. Badge count pulls you in daily.
