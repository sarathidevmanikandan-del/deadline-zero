import {
  ArrowUpDown,
  Coffee,
  Cpu,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import {
  BREAK_DURATION_MINUTES,
  BREAK_ENERGY_RESTORE,
  FOCUS_BURST_ENERGY_COST,
  FOCUS_BURST_WORK_MINUTES,
} from '../game/constants';
import { EVENT_TYPES } from '../game/events';

export default function DecisionPanel({
  gameState,
  onWorkOnTask,
  onTakeBreak,
  onReprioritize,
  onHandleDistractions,
}) {
  const activeDistractions = gameState.events.filter(
    (e) => e.type === EVENT_TYPES.DISTRACTION && !e.resolved
  ).length;

  const strategies = [
    { id: 'deadline', label: 'Deadline' },
    { id: 'priority', label: 'Priority' },
    { id: 'duration', label: 'Quickest' },
  ];

  return (
    <section className="glass-panel-purple rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="rounded-xl bg-purple-500/20 p-2 text-purple-300">
          <Cpu className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-base font-bold tracking-wide text-white">
            DECISION CONSOLE
          </h2>
          <p className="text-xs text-slate-400">Tactical commands & resource allocation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {/* Work on Task */}
        <button
          onClick={onWorkOnTask}
          className="flex flex-col items-start rounded-xl border border-cyan-400/35 bg-cyan-500/12 p-3 text-left transition hover:border-cyan-400/70 hover:bg-cyan-500/20"
        >
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-cyan-200">
              <Zap className="h-4 w-4 text-cyan-400" />
              Work on Task
            </span>
            <span className="font-mono-tech text-[10px] text-cyan-300">
              +{FOCUS_BURST_WORK_MINUTES}m work
            </span>
          </div>
          <span className="mt-1 text-[11px] text-slate-300">
            Focus Burst (-{FOCUS_BURST_ENERGY_COST}% Energy)
          </span>
        </button>

        {/* Take a Break */}
        <button
          onClick={onTakeBreak}
          className="flex flex-col items-start rounded-xl border border-emerald-400/35 bg-emerald-500/12 p-3 text-left transition hover:border-emerald-400/70 hover:bg-emerald-500/20"
        >
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-200">
              <Coffee className="h-4 w-4 text-emerald-400" />
              Take a Break
            </span>
            <span className="font-mono-tech text-[10px] text-emerald-300">
              +{BREAK_ENERGY_RESTORE}% Energy
            </span>
          </div>
          <span className="mt-1 text-[11px] text-slate-300">
            Recharge Focus (-{BREAK_DURATION_MINUTES}m clock)
          </span>
        </button>

        {/* Handle Distractions */}
        <button
          onClick={onHandleDistractions}
          className={`flex flex-col items-start rounded-xl border p-3 text-left transition sm:col-span-2 ${
            activeDistractions > 0
              ? 'border-amber-400/60 bg-amber-500/18 hover:bg-amber-500/28'
              : 'border-white/10 bg-slate-900/60 hover:border-purple-400/40'
          }`}
        >
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <ShieldCheck
                className={`h-4 w-4 ${
                  activeDistractions > 0 ? 'text-amber-400' : 'text-purple-400'
                }`}
              />
              Handle Distractions
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-bold ${
                activeDistractions > 0
                  ? 'bg-amber-400/25 text-amber-200'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {activeDistractions} ACTIVE
            </span>
          </div>
          <span className="mt-1 text-[11px] text-slate-300">
            {activeDistractions > 0
              ? 'Clear interruption to stop Focus drain & earn bonus points'
              : 'No active interruptions right now'}
          </span>
        </button>
      </div>

      {/* Reprioritize Tasks */}
      <div className="mt-3.5 rounded-xl border border-white/10 bg-slate-950/60 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <ArrowUpDown className="h-3.5 w-3.5 text-purple-400" />
          Reprioritize Tasks
        </div>
        <div className="grid grid-cols-3 gap-2">
          {strategies.map((s) => {
            const active = gameState.sortStrategy === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onReprioritize(s.id)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-purple-400/60 bg-purple-500/20 text-purple-200'
                    : 'border-white/10 bg-slate-900/70 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
