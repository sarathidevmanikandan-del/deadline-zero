import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FastForward,
  Play,
  SkipForward,
  XOctagon,
} from 'lucide-react';
import { TASK_STATUS } from '../game/constants';
import { formatDuration, formatVirtualClock } from '../utils/timeFormat';

const PRIORITY_STYLES = {
  Critical: 'border-rose-500/50 bg-rose-500/15 text-rose-300',
  High: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
  Medium: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300',
  Low: 'border-slate-500/40 bg-slate-500/15 text-slate-300',
};

export default function TaskCard({
  task,
  isActive,
  virtualMinutes,
  energy,
  onStart,
  onComplete,
  onPostpone,
}) {
  const isDone = task.status === TASK_STATUS.COMPLETED;
  const isMissed = task.status === TASK_STATUS.MISSED;
  const isLocked = isDone || isMissed;

  const progressPct = Math.min(
    100,
    Math.round((task.progressMinutes / Math.max(1, task.durationMinutes)) * 100)
  );
  const remainingWork = Math.max(0, Math.ceil(task.durationMinutes - task.progressMinutes));
  const timeToDeadline = task.deadlineMinutes - virtualMinutes;
  const isUrgent = !isLocked && timeToDeadline <= 60;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border p-4 transition ${
        isActive
          ? 'border-cyan-400/70 bg-cyan-950/25 neon-glow-blue'
          : isDone
          ? 'border-emerald-500/30 bg-emerald-950/15 opacity-75'
          : isMissed
          ? 'border-rose-500/35 bg-rose-950/20 opacity-75'
          : 'border-white/10 bg-slate-900/65 hover:border-cyan-400/35'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md border px-2 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider ${
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
            }`}
          >
            {task.priority}
          </span>
          <span className="rounded-md border border-white/10 bg-slate-800/70 px-2 py-0.5 font-mono-tech text-[10px] text-slate-300">
            {task.category}
          </span>
          {task.isBonusEventTask && (
            <span className="rounded-md border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 font-mono-tech text-[10px] text-purple-300">
              UNEXPECTED
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 font-mono-tech text-xs">
          {isDone && (
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> COMPLETED
            </span>
          )}
          {isMissed && (
            <span className="flex items-center gap-1 text-rose-400">
              <XOctagon className="h-3.5 w-3.5" /> MISSED
            </span>
          )}
          {!isLocked && (
            <span className={isUrgent ? 'text-rose-300 font-semibold' : 'text-slate-300'}>
              Due {formatVirtualClock(task.deadlineMinutes)}
            </span>
          )}
        </div>
      </div>

      <h3 className="mt-2.5 text-base font-bold text-white">{task.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">{task.description}</p>

      {/* Progress & Meta */}
      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between font-mono-tech text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            Est. {formatDuration(task.durationMinutes)} ({remainingWork}m left)
          </span>
          <span className="text-cyan-300">{progressPct}%</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className={`h-full transition-all duration-300 ${
              isDone
                ? 'bg-emerald-400'
                : isMissed
                ? 'bg-rose-500'
                : isActive
                ? 'bg-gradient-to-r from-cyan-400 to-purple-500'
                : 'bg-cyan-500/70'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {!isDone && (
          <p className="flex items-start gap-1.5 text-[11px] text-slate-400">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400/80" />
            <span>Miss consequence: {task.consequence}</span>
          </p>
        )}
      </div>

      {/* Action Buttons */}
      {!isLocked && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            onClick={() => onStart(task.id)}
            disabled={isActive || energy <= 0}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              isActive
                ? 'cursor-default border border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                : energy <= 0
                ? 'cursor-not-allowed border border-white/10 bg-slate-800 text-slate-500'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:brightness-110'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            {isActive ? 'Working...' : 'Start Task'}
          </button>

          <button
            onClick={() => onComplete(task.id)}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <FastForward className="h-3.5 w-3.5" />
            Complete Task
          </button>

          <button
            onClick={() => onPostpone(task.id)}
            className="ml-auto flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-amber-400/40 hover:text-amber-200"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Postpone
          </button>
        </div>
      )}
    </motion.div>
  );
}
