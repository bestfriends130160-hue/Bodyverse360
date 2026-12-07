# BODYVERSE 360

**Your Life. Your Body. Your Digital Twin.**

An interactive Human Digital Twin platform built for **BETATHON 2026 — Fitness Track**.
BODYVERSE 360 connects everyday lifestyle choices — sleep, nutrition, hydration, activity and
stress — to six physiological body systems through educational explanations, an interactive 3D
model and a What-If Impact Simulator.

> This is an educational demonstration, not a medical device. It does not measure, diagnose or
> predict the condition of internal organs. All indicators are derived from user-entered
> lifestyle data and transparent rule-based estimates.

---

## Features

### 1. Personal Dashboard
- Welcome profile, daily lifestyle overview and overall lifestyle-consistency indicator.
- Sleep, nutrition, hydration, activity and mental well-being summaries from the latest entry.
- Six-system body overview with tap-through to the Digital Twin.
- Key insights, a per-factor "check" for the day, and recent history.
- Everything reflects real recorded values (or the preloaded demo data).

### 2. Interactive Digital Twin (signature feature)
- 3D human anatomy model (Three.js + React Three Fiber) with rotate/zoom controls.
- Six selectable, hoverable systems: muscular, cardiovascular, respiratory, digestive,
  skeletal and nervous.
- Per-system: overview, lifestyle factors, positive/negative associations, your recorded data,
  a personalised suggestion and evidence references.
- Interactive 2D illustrated-anatomy fallback (also toggleable manually) if WebGL is unavailable.

### 3. Daily Lifestyle Journal
- Sleep (duration, quality, bedtime, wake time), nutrition (meals, protein, fibre, quality),
  hydration (intake + goal), activity (type, duration, intensity, sedentary time) and
  mental well-being (stress, mood, relaxation).
- Validation, day-by-day navigation, editing and deleting of past entries.
- Persisted in LocalStorage — records survive page refreshes.

### 4. What-If Impact Simulator
- Sliders for sleep, exercise, water, stress, protein, fibre and sedentary time.
- Side-by-side original/modified comparison table, live-updating bar chart of all six system
  indicators, and per-system explanations of the change.
- "Load today's data" pulls your latest journal entry as the baseline.

### 5. My Body Progress
- Daily trend charts across all lifestyle factors.
- Last-7-days vs previous-week averages with directional indicators.
- Journal-consistency gauge and full daily-history table.

### Intelligence Engine (no external APIs)
- `src/engine/bodyRules.ts` — system metadata, evidence references and indicator computation.
- `src/engine/impactEngine.ts` — weighted factor scoring and original-vs-modified comparison.
- `src/engine/recommendations.ts` — contextual, non-judgmental habit recommendations.

### Demo Mode
First launch seeds a demo user **Alex** with 14 days of realistic journal entries, clearly
labelled with a "Sample data" badge. Judges can interact immediately — no account, no API keys.
"Reset demo data" in the sidebar restores the original sample set.

---

## Tech Stack

| Layer      | Choice |
|-----------|--------|
| Framework | React 18 + Vite + TypeScript |
| Styling   | Tailwind CSS (custom dark-navy/cyan theme) |
| 3D        | Three.js, @react-three/fiber, @react-three/drei (lazy-loaded) |
| Charts    | Recharts |
| Icons     | Lucide React |
| Storage   | LocalStorage (`bodyverse360:v1`) |

## Project Structure

```
src/
├── App.tsx                     # Shell: sidebar, mobile drawer, tab routing
├── index.css                   # Theme tokens, glassmorphism utilities
├── components/
│   ├── CanvasErrorBoundary.tsx # WebGL failure → 2D fallback
│   ├── PageHeader.tsx          # Header, demo badge, educational notes
│   ├── StatCard.tsx            # Metric card with progress bar
│   └── SystemGrid.tsx          # Six-system indicator grid
├── data/
│   ├── types.ts                # User, DailyEntry, SystemIndicators…
│   ├── store.tsx               # LocalStorage-backed React context store
│   └── demoData.ts             # Alex's 14-day sample dataset
├── engine/                     # BODYVERSE intelligence engine
│   ├── bodyRules.ts            # System metadata + indicator rules
│   ├── impactEngine.ts         # Simulation comparison logic
│   └── recommendations.ts      # Recommendation rules
└── modules/
    ├── dashboard/Dashboard.tsx
    ├── twin/                   # DigitalTwin, TwinCanvas (3D), AnatomyIllustration (2D)
    ├── journal/LifestyleJournal.tsx
    ├── simulator/ImpactSimulator.tsx
    └── progress/Progress.tsx
```

## Getting Started

```bash
npm install
npm run dev      # local development
npm run build    # production build → dist/
npm run preview  # serve the production build locally
```

No environment variables, API keys or backend are required.

## Deployment

The build outputs static files to `dist/`, deployable to any static host:

- **Vercel / Netlify** — import the repo; the Vite preset auto-detects
  (build: `npm run build`, output: `dist`).
- **Any static hosting** — upload the contents of `dist/`.

## Architecture Notes

All five modules read from one shared store, so a saved journal entry instantly updates the
dashboard, twin indicators and progress charts. The intelligence engine is pure TypeScript with
transparent, weighted rules — each system indicator is a weighted blend of relevant lifestyle
factors, and the simulator simply recomputes those blends for the modified scenario. The 3D
canvas is code-split and wrapped in an error boundary; any WebGL failure falls back to the
selectable illustrated anatomy, so the twin is never an empty screen.

## Team

Built by a 3-developer team for BETATHON 2026, Fitness Track.
