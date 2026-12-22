import { AnimatePresence, motion } from 'framer-motion';
import { BellRing, Flame, Radio, Sparkles, ZapOff } from 'lucide-react';
import { EVENT_TYPES } from '../game/events';
import { formatVirtualClock } from '../utils/timeFormat';

export default function EventPanel({ events, onHandleDistractions }) {
  return (
    <section className="glass-panel flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold tracking-wide text-white">
              LIVE EVENT FEED
            </h2>
            <p className="text-xs text-slate-400">
              Interruptions, alerts & unexpected tasks
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[310px]">
        <AnimatePresence initial={false}>
          {events.map((evt) => {
            const isActiveDistraction =
              evt.type === EVENT_TYPES.DISTRACTION && !evt.resolved;
            const isAlert = evt.type === EVENT_TYPES.DEADLINE_ALERT;
            const isUnexpected = evt.type === EVENT_TYPES.UNEXPECTED_TASK;

            const Icon = isActiveDistraction
              ? ZapOff
              : isAlert
              ? BellRing
              : isUnexpected
              ? Flame
              : Sparkles;

            return (
              <motion.div
                key={evt.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className={`rounded-xl border p-3 text-xs transition ${
                  isActiveDistraction
                    ? 'border-amber-400/60 bg-amber-950/35'
                    : isAlert
                    ? 'border-rose-500/40 bg-rose-950/25'
                    : isUnexpected
                    ? 'border-purple-400/45 bg-purple-950/25'
                    : 'border-white/10 bg-slate-900/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActiveDistraction
                          ? 'text-amber-400'
                          : isAlert
                          ? 'text-rose-400'
                          : isUnexpected
                          ? 'text-purple-400'
                          : 'text-cyan-400'
                      }`}
                    />
                    <span>{evt.title}</span>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[10px] text-slate-400">
                    {formatVirtualClock(evt.timestampMinutes)}
                  </span>
                </div>

                <p className="mt-1 text-slate-300 leading-relaxed">{evt.description}</p>

                {isActiveDistraction && (
                  <button
                    onClick={onHandleDistractions}
                    className="mt-2 rounded-lg bg-amber-500/25 border border-amber-400/50 px-2.5 py-1 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/35"
                  >
                    Resolve Distraction Now
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
