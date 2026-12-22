import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BatteryCharging,
  Bot,
  CheckCircle2,
  Home,
  RotateCcw,
  Trophy,
  XOctagon,
} from 'lucide-react';
import { getCoachingFeedback } from '../ai/aiCoach';
import { computePerformanceReport } from '../game/scoring';

export default function ResultsScreen({ gameState, onReplay, onGoHome }) {
  const report = computePerformanceReport(gameState);
  const [coachFeedback, setCoachFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    getCoachingFeedback(gameState, report).then((res) => {
      if (active) setCoachFeedback(res);
    });
    return () => {
      active = false;
    };
  }, [gameState]);

  const stats = [
    {
      label: 'Final Score',
      value: report.finalScore,
      sub: `Base ${report.rawScore} + ${report.endEnergyBonus} energy bonus`,
      icon: Trophy,
      color: 'text-cyan-400',
    },
    {
      label: 'Completed Tasks',
      value: `${report.completedCount} / ${report.totalTasks}`,
      sub: `${report.completionRate}% completion rate`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
    },
    {
      label: 'Missed Deadlines',
      value: report.missedCount,
      sub: `${report.distractionsHandled} distractions cleared`,
      icon: XOctagon,
      color: 'text-rose-400',
    },
    {
      label: 'Remaining Energy',
      value: `${report.remainingEnergy}%`,
      sub: `${report.breaksTaken} break(s) taken`,
      icon: BatteryCharging,
      color: 'text-purple-400',
    },
  ];

  return (
    <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-3xl p-6 sm:p-8"
      >
        {/* Header & Grade */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-400">
              End-of-Day Debrief — 08:00 PM
            </p>
            <h1 className="font-display mt-1 text-2xl font-black text-white sm:text-4xl">
              {report.title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">{report.summary}</p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-purple-400/40 bg-purple-500/15 px-5 py-3 neon-glow-purple">
            <Award className="h-8 w-8 text-purple-300" />
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-purple-300">
                Rank
              </div>
              <div className="font-display text-3xl font-black text-white">
                {report.grade}
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-slate-900/65 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">{item.label}</span>
                  <Icon className={`h-4 w-4 ${item.color}`} />
                </div>
                <div className="font-mono-tech mt-2 text-2xl font-bold text-white">
                  {item.value}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">{item.sub}</div>
              </div>
            );
          })}
        </div>

        {/* AI Coach / Rule-Based Tactical Feedback */}
        {coachFeedback && (
          <div className="mt-6 rounded-2xl border border-cyan-400/25 bg-slate-950/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                <Bot className="h-4 w-4" />
                Tactical Performance Analysis
              </div>
              <span className="rounded-full border border-white/10 bg-slate-900 px-2.5 py-0.5 font-mono-tech text-[10px] text-slate-400">
                {coachFeedback.source}
              </span>
            </div>

            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {coachFeedback.insights.map((insight, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                  <span>{insight}</span>
                </li>
              ))}
            </ul>

            <p className="mt-3 rounded-xl border border-purple-400/25 bg-purple-500/10 px-3.5 py-2.5 text-xs text-purple-200">
              {coachFeedback.nextAction}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/80 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Intro Screen
          </button>

          <button
            onClick={onReplay}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-6 py-2.5 font-display text-sm font-bold tracking-wider text-white neon-glow-blue transition hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" />
            REPLAY MISSION
          </button>
        </div>
      </motion.div>
    </div>
  );
}
