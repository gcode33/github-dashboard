# UI Modernization — Todo

## Phase 1: Design System & Foundation
- [ ] Create `tailwind.config.ts` with custom color tokens (GitHub dark palette)
- [ ] Add system font stack + accent color CSS variables to `index.css`
- [ ] Create `Skeleton.tsx` — reusable loading skeleton component
- [ ] Create SVG logo component for login + favicon

## Phase 2: Login Page
- [ ] L1: Replace hexagon with SVG logo component
- [ ] L2: Redesign GitHub button — white bg, proper mark, hover state
- [ ] L3: Card-based layout with radial gradient background
- [ ] L4: Typography — proper heading hierarchy
- [ ] L5: Background gradient + optional pattern

## Phase 3: Dashboard Shell
- [ ] D1: Redesign sidebar — accent borders, user block, visual hierarchy
- [ ] D2: Welcome header with time-of-day greeting + date
- [ ] D12: Add transitions to all interactive elements
- [ ] D13: Replace "Loading..." text with Skeleton loaders
- [ ] D15: Custom SVG favicon

## Phase 4: Dashboard Content
- [ ] D3: Stat row — colored icons, hover effects, CI failure pulse
- [ ] D4: Activity heatmap — larger squares, month labels, GitHub color scale
- [ ] D5: Language bar — thicker, rounded, pill legend
- [ ] D6: Panel grid — colored left-border accents per panel type
- [ ] D7: PR panel — larger staleness dots, repo badges, status pills
- [ ] D8: CI panel — left-border status, status badges, branch pills
- [ ] D9: Issues panel — repo pills, label dots
- [ ] D10: Repos panel — language dots, private badges, star counts

## Phase 5: Focus Page
- [ ] D11: Conditional hero (all clear vs. attention needed)
- [ ] Failing CI: danger-themed rows with badges
- [ ] Stale PRs: warning-themed cards with staleness dots
- [ ] Empty section collapse

## Phase 6: Polish
- [ ] D14: Verify mobile responsiveness
- [ ] Final color pass — ensure all tokens match the design system
- [ ] Test all hover/transition states
