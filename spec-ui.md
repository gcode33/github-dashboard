# Spec: UI Modernization

## Summary

Overhaul the dashboard's visual design from a wireframe-like dark theme to a polished, professional dashboard with proper branding, GitHub-green accent color, card depth, iconography, typographic hierarchy, and responsive polish. The existing functionality and data pipeline are untouched — this is a pure UI layer redesign.

---

## Design System

### Colors
| Token | Value | Usage |
|-------|-------|-------|
| `bg-root` | `#0d1117` (GitHub dark) | Page background |
| `bg-card` | `#161b22` | Panel/card backgrounds |
| `bg-card-hover` | `#1c2128` | Card hover state |
| `border-default` | `#30363d` | Card borders |
| `border-accent` | `#238636` (GitHub green) | Active/highlight borders |
| `accent` | `#238636` | Primary accent — buttons, links, highlights |
| `accent-hover` | `#2ea043` | Hover state for accent |
| `text-primary` | `#e6edf3` | Main text |
| `text-secondary` | `#8b949e` | Muted/secondary text |
| `text-tertiary` | `#6e7681` | Captions, metadata |
| `success` | `#3fb950` | Green — passing CI, fresh PRs |
| `warning` | `#d29922` | Yellow — aging PRs |
| `danger` | `#f85149` | Red — failed CI, stale PRs |
| `info` | `#58a6ff` | Blue — links, info |

### Typography
- System font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- Monospace for code/data: `"SF Mono", "Fira Code", monospace`
- Scale: `text-xs` (12px) → `text-sm` (14px) → `text-base` (16px) → `text-lg` (18px) → `text-xl` (20px) → `text-2xl` (24px) → `text-3xl` (30px)

### Spacing
- Panel padding: `p-5` (20px)
- Section gap: `gap-5`
- Card internal spacing: `p-4`
- Icon sizes: `w-5 h-5` (20px) for UI icons, `w-4 h-4` (16px) for inline

### Borders & Depth
- Cards: `border border-[#30363d] rounded-xl`
- No box shadows — use ring/border for depth (GitHub's style)
- Interactive elements: ring on focus, subtle border color change on hover

---

## Requirements

### Login Page

- **L1 — Branding**: Replace unicode "⬡" with a custom SVG logo (a stylized dashboard/graph icon) in GitHub green
- **L2 — GitHub button**: White background button with black text, GitHub mark icon, `hover:bg-gray-100`. GitHub's actual brand treatment.
- **L3 — Layout**: Card-based layout. Centered card on dark background with subtle radial gradient. Card contains logo, title, subtitle, and button.
- **L4 — Typography**: Title in `text-2xl font-bold`, subtitle in `text-sm text-secondary`, button text in `font-medium`
- **L5 — Background**: `bg-root` with a subtle radial gradient from `#1c2128` at center to `#0d1117` at edges. Optional subtle dot pattern.

### Dashboard Shell

- **D1 — Sidebar redesign**:
  - Width: 256px (w-64)
  - User section at top: larger avatar (w-10 h-10), username in `font-semibold`, "Personal dashboard" subtitle in `text-xs text-tertiary`
  - Nav items: icon + label, rounded-lg, `text-secondary` default → `text-primary bg-[#1c2128]` when active
  - Active item has a left accent border (3px `bg-accent`)
  - Separator between nav and bottom actions
  - Bottom: refresh icon button + logout as subtle text link
  - Divider line between items

- **D2 — Content area**:
  - Max-width `7xl`, centered
  - Welcome header: "Good morning/afternoon/evening, {username}" with current date
  - Subtle top border separating content from nothing (first child)

### Dashboard Page

- **D3 — Stat row redesign**:
  - 4 cards in a row
  - Each card: icon (colored) + number (text-2xl font-bold) + label (text-xs text-secondary)
  - Icons: git-pull-request (blue), issue-opened (green), x-circle (red when >0, gray when 0), code (purple)
  - Cards have subtle hover: `hover:bg-[#1c2128] transition-colors`
  - CI failures card pulses red border when count > 0

- **D4 — Activity heatmap redesign**:
  - Full-width card
  - Squares: `w-3.5 h-3.5 rounded-sm` (up from 3px)
  - Color scale: `#161b22` (empty) → `#0e4429` → `#006d32` → `#26a641` → `#39d353` (GitHub's actual scale)
  - Month labels along the top
  - Total contribution count in the header
  - Scrollable on mobile, full grid on desktop
  - Legend at bottom: "Less" [squares] "More"

- **D5 — Language bar redesign**:
  - Thicker bar: `h-3` (up from h-2)
  - Rounded full: `rounded-full`
  - Legend as colored pills/tags: `rounded-full px-2 py-0.5 text-xs` with language color bg at 20% opacity
  - Show top 5 languages in legend, rest as "+N more"

- **D6 — Panel grid redesign**:
  - 2×2 grid on desktop, stacked on mobile
  - Each panel has a colored left-border accent (4px) matching its theme:
    - PRs: blue (`#58a6ff`)
    - Issues: green (`#3fb950`)
    - CI: amber (`#d29922`)
    - Repos: purple (`#a371f7`)

### Panel Components

- **D7 — PR panel**:
  - Staleness dots: `w-3 h-3` (up from w-2 h-2), with tooltip on hover
  - Each PR card: repo badge (pill), title, time-ago, staleness dot aligned right
  - "Opened by you" / "Review requested" as section headers with count badges
  - Empty state: icon + "No open pull requests" in secondary text

- **D8 — CI panel**:
  - Status indicator: larger dot `w-3 h-3`
  - Failed row: `border-l-4 border-danger` with `bg-[#f85149]/5` background
  - Success row: `border-l-4 border-success` with `bg-[#3fb950]/5`
  - Each row shows: dot + repo name + branch (as pill) + time-ago + status badge
  - Status badges: "passing" (green bg), "failing" (red bg), "no runs" (gray bg)

- **D9 — Issues panel**:
  - Issue cards with subtle left accent based on labels (if labels exist)
  - Repo as a pill badge
  - Title, time-ago
  - Empty state: icon + "No assigned issues"

- **D10 — Repos panel**:
  - Language dot + language name
  - Private badge: small lock icon + "Private" pill
  - Stars count with star icon
  - Last pushed time

### Focus Page

- **D11 — Focus page redesign**:
  - Hero section at top: conditional greeting
    - If all clear: large green checkmark icon, "All clear — nothing needs your attention" 
    - If issues: "You have X items needing attention" with count
  - Failing CI section: danger-themed, each row with run link, branch, time
  - Stale PRs section: warning-themed, each card with staleness dot, repo badge, title
  - Empty sections collapse or show muted "none" state
  - Refresh button in header to re-check

### Polish & Responsiveness

- **D12 — Transitions**: All interactive elements have `transition-colors duration-150`
- **D13 — Loading states**: Skeleton loaders (pulsing gray bars) instead of "Loading..." text
- **D14 — Mobile**: Sidebar → bottom nav (already done). Stat row → 2×2 grid. Panels → stacked. Heatmap → horizontal scroll.
- **D15 — Favicon**: Custom SVG favicon (stylized graph/chart icon)

---

## Component Tree (revised)

```
App
├── Login
│   └── LoginCard (logo, title, subtitle, GitHub button)
└── DashboardLayout
    ├── Sidebar
    │   ├── UserBlock (avatar, name, subtitle)
    │   ├── NavSection (Dashboard, Focus)
    │   ├── Divider
    │   └── ActionsSection (Refresh, Logout)
    └── ContentArea
        ├── DashboardPage
        │   ├── WelcomeHeader (greeting + date)
        │   ├── StatRow (4 icon-cards)
        │   ├── ActivityHeatmap (with month labels)
        │   ├── LanguageBar (thicker, pills legend)
        │   └── PanelGrid (2×2 with accent borders)
        │       ├── PRsPanel (staleness dots, badges)
        │       ├── IssuesPanel
        │       ├── CIPanel (accent borders, badges)
        │       └── ReposPanel
        └── FocusPage
            ├── FocusHero (conditional greeting)
            ├── FailingCIList
            └── StalePRList
```

---

## Acceptance Criteria

- [ ] Login page has proper logo, branded GitHub button, card layout, gradient background
- [ ] Sidebar has accent borders on active nav, user block with subtitle, visual hierarchy
- [ ] Welcome header shows time-of-day greeting + date
- [ ] Stat row has colored icons, hover effects, CI failures card pulses
- [ ] Activity heatmap uses GitHub's actual green color scale, month labels, readable squares
- [ ] Language bar is thicker, rounded, with pill-shaped legend
- [ ] Panel grid has colored left-border accents per panel type
- [ ] PR cards have visible staleness dots (12px) and repo badges
- [ ] CI rows have success/failure left-border + status badges
- [ ] Focus page has conditional hero (All clear vs. items needing attention)
- [ ] Loading states use skeleton loaders instead of text
- [ ] All interactive elements have smooth transitions
- [ ] Mobile responsive (already structured, verify)
- [ ] Custom SVG favicon
