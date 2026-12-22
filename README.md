# DEADLINE ZERO

**One Day. Too Many Responsibilities. Can You Survive?**

DEADLINE ZERO is a futuristic time-management strategy simulation built with React, Vite, Tailwind CSS, Framer Motion, and Lucide React.

## Tech Stack
- React 19 + Vite
- Tailwind CSS v4
- Framer Motion
- Lucide React
- LocalStorage persistence

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Project Structure
- `src/game/` — Core deterministic game engine (`gameEngine.js`, `taskManager.js`, `scoring.js`, `events.js`, `constants.js`)
- `src/ai/` — Phase 2 AI Coach interface (`aiCoach.js`) with a clearly labelled Phase 1 rule-based tactical evaluator
- `src/components/` — Reusable HUD, Task, Decision, Event, and Modal components
- `src/pages/` — `IntroScreen`, `GameScreen`, `ResultsScreen`
- `src/hooks/` — `useGameState` simulation loop & LocalStorage sync
- `src/utils/` — Time formatting & safe LocalStorage persistence

## Phase 2 Roadmap
- Connect `src/ai/aiCoach.js` to a secure backend proxy using Gemini API (no secret keys in frontend).
- Add multi-day campaign scenarios, sound effects synthesizer, and global leaderboard.
