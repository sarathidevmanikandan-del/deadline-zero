import { motion } from 'framer-motion';
import { Gauge, Sparkles, Trash2, X } from 'lucide-react';

const SPEED_OPTIONS = [
  { label: 'Blitz (6s / hr)', value: 6, desc: 'High-intensity speedrun' },
  { label: 'Standard (10s / hr)', value: 10, desc: 'Recommended simulation pace' },
  { label: 'Relaxed (15s / hr)', value: 15, desc: 'More time to plan each move' },
];

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetSavedGame,
  hasSavedGame,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel-purple relative w-full max-w-md rounded-2xl p-6 text-slate-100"
      >
        <button
          onClick={onClose}
          aria-label="Close Settings"
          className="absolute right-4 top-4 rounded-lg border border-white/10 p-1.5 text-slate-400 transition hover:border-purple-400/40 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-purple-400">
            System Configuration
          </p>
          <h2 className="font-display text-2xl font-bold text-white">SETTINGS</h2>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Gauge className="h-4 w-4 text-cyan-400" />
              Simulation Clock Speed
            </label>
            <div className="grid gap-2">
              {SPEED_OPTIONS.map((opt) => {
                const active = settings.secondsPerVirtualHour === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => onUpdateSettings({ secondsPerVirtualHour: opt.value })}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? 'border-cyan-400/60 bg-cyan-500/15 text-white'
                        : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold">{opt.label}</div>
                      <div className="text-xs text-slate-400">{opt.desc}</div>
                    </div>
                    {active && (
                      <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 font-mono-tech text-[11px] text-cyan-300">
                        ACTIVE
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/60 px-3.5 py-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <div>
                <div className="text-sm font-medium text-white">Reduced Background Motion</div>
                <div className="text-xs text-slate-400">Calms ambient glow animations</div>
              </div>
            </div>
            <button
              onClick={() =>
                onUpdateSettings({ reducedMotion: !settings.reducedMotion })
              }
              className={`h-6 w-11 rounded-full transition ${
                settings.reducedMotion ? 'bg-purple-500' : 'bg-slate-700'
              }`}
              aria-label="Toggle Reduced Motion"
            >
              <span
                className={`block h-5 w-5 transform rounded-full bg-white transition ${
                  settings.reducedMotion ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {hasSavedGame && onResetSavedGame && (
            <button
              onClick={() => {
                onResetSavedGame();
                onClose();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Clear Saved Mission Progress
            </button>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
