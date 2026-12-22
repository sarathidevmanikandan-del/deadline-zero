import { motion } from 'framer-motion';
import {
  BatteryCharging,
  Clock,
  Crosshair,
  Home,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Trophy,
} from 'lucide-react';
import { TOTAL_DAY_MINUTES } from '../game/constants';
import { getStageForMinute } from '../game/gameEngine';
import { formatRemainingTime, formatVirtualClock } from '../utils/timeFormat';

export default function HudBar({
  gameState,
  onTogglePause,
  onRestart,
  onOpenSettings,
  onGoHome,
}) {
  const stage = getStageForMinute(gameState.virtualMinutes);
  const remainingMinutes = Math.max(0, TOTAL_DAY_MINUTES - gameState.virtualMinutes);
  const energyPct = Math.round(gameState.energy);
  const focusPct = Math.round(gameState.focus);

  const isCriticalTime = remainingMinutes <= 120;

  return (
    <header className="glass-panel rounded-2xl p-3.5 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Brand, Stage & Digital Countdown Clock */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            onClick={onGoHome}
            title="Return to Intro Screen"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/25 bg-slate-900/80 text-cyan-300 transition hover:border-cyan-400/60 hover:text-white"
          >
            <Home className="h-4 w-4" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-wider text-white sm:text-base">
                DEADLINE ZERO
              </span>
              <span className="rounded-md border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-purple-300">
                {stage.code}
              </span>
            </div>
            <p className="font-mono-tech text-xs text-cyan-300/90">{stage.name}</p>
          </div>

          {/* Digital Clock */}
          <div
            className={`ml-auto flex items-center gap-3 rounded-xl border px-3.5 py-2 lg:ml-2 ${
              isCriticalTime
                ? 'border-rose-500/50 bg-rose-950/35'
                : 'border-cyan-400/30 bg-slate-950/70'
            }`}
          >
            <Clock
              className={`h-4 w-4 ${
                isCriticalTime ? 'animate-pulse text-rose-400' : 'text-cyan-400'
              }`}
            />
            <div>
              <motion.div
                key={Math.floor(gameState.virtualMinutes)}
                className="font-mono-tech text-base font-bold tracking-wider text-white sm:text-lg"
              >
                {formatVirtualClock(gameState.virtualMinutes)}
              </motion.div>
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                Left: <span className={isCriticalTime ? 'text-rose-300' : 'text-cyan-300'}>{formatRemainingTime(remainingMinutes)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Middle: Energy, Focus & Score Meters */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:min-w-[420px]">
          {/* Energy Meter */}
          <div className="rounded-xl border border-white/10 bg-slate-950/60 px-2.5 py-2 sm:px-3">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[11px]">
              <span className="flex items-center gap-1 font-medium text-emerald-300">
                <BatteryCharging className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                Energy
              </span>
              <span className="font-mono-tech font-bold text-white">{energyPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all duration-300 ${
                  energyPct <= 20
                    ? 'bg-rose-500'
                    : energyPct <= 50
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${energyPct}%` }}
              />
            </div>
          </div>

          {/* Focus Meter */}
          <div className="rounded-xl border border-white/10 bg-slate-950/60 px-2.5 py-2 sm:px-3">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[11px]">
              <span className="flex items-center gap-1 font-medium text-purple-300">
                <Crosshair className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                Focus
              </span>
              <span className="font-mono-tech font-bold text-white">{focusPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-300"
                style={{ width: `${focusPct}%` }}
              />
            </div>
          </div>

          {/* Productivity Score */}
          <div className="rounded-xl border border-cyan-400/20 bg-slate-950/60 px-2.5 py-2 sm:px-3">
            <div className="flex items-center justify-between gap-1 text-[10px] text-cyan-300 sm:text-[11px]">
              <span className="flex items-center gap-1 font-medium">
                <Trophy className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                Score
              </span>
            </div>
            <div className="font-mono-tech text-sm font-bold text-white sm:text-lg">
              {gameState.score}
            </div>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onTogglePause}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              gameState.isPaused
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            {gameState.isPaused ? (
              <>
                <Play className="h-3.5 w-3.5" /> Resume
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" /> Pause
              </>
            )}
          </button>

          <button
            onClick={onRestart}
            title="Restart Mission"
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restart</span>
          </button>

          <button
            onClick={onOpenSettings}
            title="Settings"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900/80 text-slate-300 transition hover:border-purple-400/50 hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
