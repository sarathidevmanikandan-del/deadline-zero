import { motion } from 'framer-motion';
import { BatteryCharging, Clock, Crosshair, ShieldAlert, Trophy, X } from 'lucide-react';

export default function HowToPlayModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const rules = [
    {
      icon: Clock,
      color: 'text-cyan-400',
      title: '12-Hour Countdown (8:00 AM → 8:00 PM)',
      desc: 'One virtual hour equals ~10 real seconds by default. Every action and break consumes virtual time.',
    },
    {
      icon: Crosshair,
      color: 'text-purple-400',
      title: 'Prioritize & Execute Tasks',
      desc: 'Start a task to work on it continuously, or trigger a Focus Burst. Finish tasks before their deadline to earn early bonuses.',
    },
    {
      icon: BatteryCharging,
      color: 'text-emerald-400',
      title: 'Manage Energy & Focus',
      desc: 'Working drains Energy. If Energy hits 0%, you cannot work until you Take a Break (+25% Energy, -30m virtual time).',
    },
    {
      icon: ShieldAlert,
      color: 'text-amber-400',
      title: 'Handle Interruptions & Consequences',
      desc: 'Distractions drain Focus until cleared. Postponing Critical or High tasks carries immediate score & focus penalties.',
    },
    {
      icon: Trophy,
      color: 'text-sky-400',
      title: 'Survive All 4 Stages',
      desc: 'Progress from Morning Chaos to Deadline Zero. Maximize your Productivity Score and end-of-day completion rate.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel relative w-full max-w-xl rounded-2xl p-6 text-slate-100"
      >
        <button
          onClick={onClose}
          aria-label="Close How to Play"
          className="absolute right-4 top-4 rounded-lg border border-white/10 p-1.5 text-slate-400 transition hover:border-cyan-400/40 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5">
          <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-400">
            Tactical Briefing
          </p>
          <h2 className="font-display text-2xl font-bold text-white">
            HOW TO SURVIVE DEADLINE ZERO
          </h2>
        </div>

        <div className="space-y-3.5">
          {rules.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-xl border border-white/8 bg-slate-900/55 p-3.5"
              >
                <div className={`mt-0.5 rounded-lg bg-slate-800/80 p-2 ${item.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            Got It — Ready to Deploy
          </button>
        </div>
      </motion.div>
    </div>
  );
}
