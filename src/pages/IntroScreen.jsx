import { motion } from 'framer-motion';
import { BookOpen, Play, RotateCcw, Settings, Shield, Zap } from 'lucide-react';
import logoSvg from '../assets/logo.svg';
import { GAME_STAGES } from '../game/constants';

export default function IntroScreen({
  hasSavedGame,
  onStartMission,
  onResumeMission,
  onOpenHowToPlay,
  onOpenSettings,
}) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-4xl text-center"
      >
        {/* Logo & Badge */}
        <div className="mx-auto mb-6 flex flex-col items-center">
          <motion.img
            src={logoSvg}
            alt="DEADLINE ZERO Logo"
            className="h-20 w-20 rounded-2xl neon-glow-blue"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 font-mono-tech text-xs uppercase tracking-[0.2em] text-cyan-300">
            <Zap className="h-3.5 w-3.5" />
            Time-Management Strategy Simulation
          </span>
        </div>

        {/* Title & Tagline */}
        <h1 className="font-display bg-gradient-to-r from-cyan-300 via-white to-purple-400 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-6xl">
          DEADLINE ZERO
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base font-medium text-slate-300 sm:text-xl">
          One Day. Too Many Responsibilities. Can You Survive?
        </p>

        {/* Primary Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          {hasSavedGame && (
            <button
              onClick={onResumeMission}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-600 px-7 py-3.5 font-display text-sm font-bold tracking-wider text-white shadow-lg shadow-emerald-500/25 transition hover:scale-[1.02] hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              RESUME MISSION
            </button>
          )}

          <button
            onClick={onStartMission}
            className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-8 py-3.5 font-display text-sm font-bold tracking-wider text-white neon-glow-blue transition hover:scale-[1.02] hover:brightness-110"
          >
            {hasSavedGame ? (
              <>
                <RotateCcw className="h-4 w-4" />
                NEW MISSION
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                START MISSION
              </>
            )}
          </button>

          <button
            onClick={onOpenHowToPlay}
            className="glass-panel flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
          >
            <BookOpen className="h-4 w-4 text-cyan-400" />
            HOW TO PLAY
          </button>

          <button
            onClick={onOpenSettings}
            className="glass-panel flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-purple-400/50 hover:text-white"
          >
            <Settings className="h-4 w-4 text-purple-400" />
            SETTINGS
          </button>
        </div>

        {/* 4-Stage Roadmap Preview */}
        <div className="mt-12 grid grid-cols-1 gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
          {GAME_STAGES.map((stage) => (
            <div
              key={stage.level}
              className="glass-panel rounded-2xl p-4 transition hover:border-cyan-400/40"
            >
              <div className="flex items-center justify-between font-mono-tech text-[11px] text-cyan-400">
                <span>{stage.code}</span>
                <Shield className="h-3.5 w-3.5 text-purple-400" />
              </div>
              <h3 className="mt-1.5 font-display text-sm font-bold text-white">
                {stage.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {stage.subtitle}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
