# Project memory

## Product intent & audience

- **Bodyverse 360** — interactive human "digital twin" web app connecting daily lifestyle habits to six physiological systems (nervous, cardiovascular, respiratory, digestive, muscular, skeletal).
- Built for a hackathon/judge audience; must be fully explorable without accounts, API keys, or external services.
- Defining experience: "Every action writes a story inside the human body." Not a generic fitness dashboard — narrative + education via the twin.
- Five interconnected modules: Dashboard, Lifestyle Journal, Digital Twin (3D), Impact Simulator, My Progress. All update reactively from one data model (e.g., a saved journal entry refreshes dashboard, twin insights, and charts).

## Brand personality & voice

- Educational and transparent: clearly distinguish established physiological knowledge vs user-reported data vs estimates vs simulations.
- Non-judgmental, practical, encouraging tone; never diagnostic; never claim to know actual organ condition.
- No fabricated health improvements; recommendations avoid extreme diet/exercise advice.
- Demo/sample data must be clearly labelled as such.

## Visual design & UX direction

- Interactive 3D anatomical figure (Three.js / React Three Fiber / Drei) with six selectable glowing systems; rotate/zoom supported.
- 2D illustrated fallback view exists (manual toggle + automatic fallback if 3D can't run).
- Impact Simulator: seven live sliders, before/after comparison table, per-system explanation cards, instantly updating six-system chart.
- Progress module: trend charts (Recharts), week-over-week comparison, consistency gauge, full history table.
- Full journey: intro → dashboard → journal entry → twin → system selection → insights → simulator → progress.
- Required UX patterns: empty states, loading states, error handling, responsive navigation, labelled demo mode with reset, working validation on all forms.
- All lucide-react icons; lucide icon for logo.

## Decisions, constraints & rationale

- Stack: Vite + React + JavaScript, Tailwind CSS, Recharts, lucide-react; no other UI packages per `.bolt/prompt`.
- **React version constraint:** project uses React 18; must pin React Three Fiber / drei to React 18-compatible versions (latest R3F requires React 19 and crashes the canvas — this was the root cause of a blank-screen crash, already fixed by pinning).
- Intelligence engine is pure local JavaScript, split into `src/engine/bodyRules.js`, `src/engine/impactEngine.js`, `src/engine/recommendations.js` — rule-based, transparent, with evidence references; no external AI required (optional AI/backend like Gemini/Supabase must never be mandatory).
- Data model: User (id, name, createdAt), DailyEntry (sleep hours/quality, water, exercise minutes/type/intensity, sedentary hours, protein/fibre estimates, meals, stress, mood), BodyInsight, Simulation (original vs modified values). Handle missing values safely.
- Persistence: LocalStorage/IndexedDB for MVP. Path alias `@/` for imports.
- Build priority order: app structure/dashboard → journal/persistence → intelligence engine → twin → simulator → progress → polish/testing. Preserve working core over advanced 3D if time is short.
- QA gate before done: build passes, all modules functional, persistence works, mobile responsive, no console errors, production build verified, demo mode (user "Alex", 14 days sample data) works.

## Open questions & assumptions

- Deployment target (Vercel vs platform-native) and final URL not yet confirmed; never claim deployment success without verification.
- Optional backend (Supabase) and AI provider remain out of scope for MVP; revisit only if requested.
- Whether evidence references should link to specific sources or remain generic educational citations is unresolved.
- Long-term data sync/multi-device support (beyond LocalStorage) undefined.