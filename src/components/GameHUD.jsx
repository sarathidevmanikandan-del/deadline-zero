import React from 'react';
import { Volume2, VolumeX, Subtitles, Pause, MessageSquare, ShieldAlert, Navigation } from 'lucide-react';
import MinimapHUD from './MinimapHUD';

export default function GameHUD({
  mission,
  chapter,
  timeRemaining,
  overrides,
  subtitle,
  subtitlesEnabled,
  onToggleSubtitles,
  muted,
  onToggleMute,
  onPause,
  onOpenComms,
  crashOverlay,
  countdownExpired,
  onRetryChapter4,
  cutsceneMode,
  playerPos,
  targetPos,
  playerYaw,
  navAngleDeg,
  navDistance,
  interactionPrompt,
  missionToast,
  alexCondition = 100,
  onSkipLine,
}) {
  const mins = String(Math.floor(timeRemaining / 60)).padStart(2, '0');
  const secs = String(timeRemaining % 60).padStart(2, '0');

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-5">
      {/* Cinematic Letterbox Bars during directed story sequences */}
      <div
        className={`fixed inset-x-0 top-0 z-10 bg-black transition-all duration-700 ${
          cutsceneMode ? 'h-10 opacity-90' : 'h-0 opacity-0'
        }`}
      />
      <div
        className={`fixed inset-x-0 bottom-0 z-10 bg-black transition-all duration-700 ${
          cutsceneMode ? 'h-10 opacity-90' : 'h-0 opacity-0'
        }`}
      />

      {/* Top Row: Left Mission Info | Center GPS Arrow | Right Minimap & Controls */}
      <div className="relative z-20 flex items-start justify-between gap-4">
        {/* Top-Left: Current Mission Title & Description */}
        <div className="pointer-events-auto max-w-sm rounded-xl border border-cyan-400/45 bg-slate-950/80 px-4 py-3 backdrop-blur-md shadow-lg shadow-cyan-950/40">
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-cyan-300">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span>{mission?.code || 'MISSION 01'} // {mission?.title}</span>
          </div>
          <p className="mt-1 text-sm font-medium text-white">{mission?.description}</p>

          {chapter === 4 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-mono">
              {[
                ['ALPHA', overrides.alpha],
                ['BETA', overrides.beta],
                ['GAMMA', overrides.gamma],
              ].map(([label, done]) => (
                <span
                  key={label}
                  className={`rounded px-2 py-0.5 border ${
                    done
                      ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-200'
                      : 'border-orange-400/60 bg-orange-500/20 text-orange-200'
                  }`}
                >
                  NODE {label}: {done ? 'OK' : 'LOCKED'}
                </span>
              ))}
            </div>
          )}

          {chapter >= 4 && chapter < 7 && (
            <div className="mt-2.5 flex items-center justify-between rounded border border-red-500/60 bg-red-950/60 px-3 py-1">
              <span className="font-mono text-[10px] tracking-widest text-red-300">COUNTDOWN</span>
              <span className="font-mono text-lg font-bold tracking-wider text-red-400">
                00:{mins}:{secs}
              </span>
            </div>
          )}
        </div>

        {/* Near-Center: Dynamic GPS Direction Arrow & Distance */}
        {!cutsceneMode && chapter < 7 && (
          <div className="hidden sm:flex flex-col items-center rounded-xl border border-amber-400/50 bg-slate-950/80 px-4 py-2 backdrop-blur-md shadow-lg">
            <div className="flex items-center gap-2">
              <div
                style={{ transform: `rotate(${navAngleDeg}deg)` }}
                className="transition-transform duration-75"
              >
                <Navigation className="h-6 w-6 text-amber-400 fill-amber-400/80" />
              </div>
              <span className="font-mono text-base font-bold text-amber-300">
                {navDistance.toFixed(1)} m
              </span>
            </div>
            <span className="font-mono text-[10px] tracking-widest text-cyan-300">
              OBJECTIVE DIRECTION
            </span>
          </div>
        )}

        {/* Top-Right: Live Minimap + Action Buttons */}
        <div className="flex flex-col items-end gap-2">
          {chapter < 7 && (
            <MinimapHUD
              playerPos={playerPos}
              targetPos={targetPos}
              playerYaw={playerYaw}
              distanceMeters={navDistance}
            />
          )}

          <div className="pointer-events-auto flex items-center gap-1.5">
            {chapter >= 3 && chapter < 7 && (
              <button
                onClick={onOpenComms}
                className="flex items-center gap-1 rounded border border-cyan-400/50 bg-slate-900/90 px-2.5 py-1.5 text-xs font-mono text-cyan-200 hover:bg-cyan-500/25 transition"
                title="Talk to ZERO AI [T]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                ZERO [T]
              </button>
            )}
            <button
              onClick={onToggleSubtitles}
              className={`flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-mono transition ${
                subtitlesEnabled
                  ? 'border-cyan-400/50 bg-slate-900/90 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/70 text-slate-400'
              }`}
              title="Toggle English Subtitles"
            >
              <Subtitles className="h-3.5 w-3.5" />
              {subtitlesEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={onToggleMute}
              className="rounded border border-slate-700 bg-slate-900/90 p-1.5 text-slate-200 hover:border-cyan-400 transition"
              title="Mute / Unmute"
            >
              {muted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4 text-cyan-300" />}
            </button>
            <button
              onClick={onPause}
              className="rounded border border-slate-700 bg-slate-900/90 p-1.5 text-slate-200 hover:border-cyan-400 transition"
              title="Pause [ESC]"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mission Feedback Toast (OBJECTIVE REACHED / MISSION UPDATED / MISSION COMPLETED) */}
      {missionToast && (
        <div className="pointer-events-none fixed left-1/2 top-24 z-30 -translate-x-1/2 rounded-lg border border-amber-400/70 bg-slate-950/90 px-6 py-2.5 text-center shadow-2xl backdrop-blur-md">
          <div className="font-mono text-sm font-bold tracking-[0.25em] text-amber-300">
            {missionToast.title}
          </div>
          {missionToast.subtitle && (
            <div className="mt-0.5 text-xs text-cyan-200">{missionToast.subtitle}</div>
          )}
        </div>
      )}

      {/* Chapter 2 Crash Glitch Overlay */}
      {crashOverlay && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center bg-red-950/55 backdrop-blur-[2px] glitch-active">
          <ShieldAlert className="h-16 w-16 text-red-400 mb-3 animate-pulse" />
          <div className="font-mono text-2xl md:text-4xl font-bold tracking-[0.3em] text-red-300">
            SYSTEM INITIALIZED
          </div>
          <div className="mt-2 font-mono text-4xl md:text-6xl font-black tracking-[0.25em] text-white drop-shadow-[0_0_24px_rgba(239,68,68,0.95)]">
            DEADLINE ZERO
          </div>
        </div>
      )}

      {/* Countdown Expired Overlay */}
      {countdownExpired && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="font-mono text-3xl font-bold tracking-widest text-red-500">
            CONTAINMENT LATTICE COLLAPSED
          </div>
          <p className="mt-2 text-slate-300 text-sm">
            The five-minute countdown expired before all override nodes were stabilized.
          </p>
          <button
            onClick={onRetryChapter4}
            className="mt-6 rounded border border-red-500 bg-red-600/20 px-6 py-2.5 font-mono text-sm text-red-200 hover:bg-red-600/40 transition"
          >
            RETRY COUNTDOWN (00:05:00)
          </button>
        </div>
      )}

      {/* Bottom Row: Bottom-Left Condition | Bottom-Center Interaction Prompt & Subtitles */}
      <div className="relative z-20 flex items-end justify-between gap-4">
        {/* Bottom-Left: Player Condition & Controls */}
        <div className="hidden md:flex flex-col gap-1.5 rounded-xl border border-cyan-500/35 bg-slate-950/80 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 font-mono text-[11px]">
            <span className="text-cyan-300">ALEX // INTEGRITY</span>
            <span className={alexCondition > 60 ? 'text-emerald-300' : 'text-orange-300'}>
              {alexCondition}%
            </span>
          </div>
          <div className="h-1.5 w-44 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${alexCondition}%` }}
            />
          </div>
          <div className="text-[10px] font-mono text-slate-300">
            WASD Move · Shift Sprint · Space Jump · Drag Look · E Interact
          </div>
        </div>

        {/* Bottom-Center: Interaction Prompts + English Subtitles */}
        <div className="mx-auto flex flex-col items-center gap-2.5">
          {interactionPrompt && !cutsceneMode && (
            <div className="rounded-lg border border-amber-400 bg-amber-500/25 px-5 py-2 font-mono text-sm font-bold tracking-wider text-amber-200 shadow-lg shadow-amber-950/50 animate-pulse">
              {interactionPrompt}
            </div>
          )}

          {subtitlesEnabled && subtitle && (
            <div className="pointer-events-auto max-w-2xl rounded-lg border border-cyan-500/40 bg-slate-950/90 px-5 py-2.5 text-center shadow-2xl backdrop-blur-sm">
              <span
                className={`mr-2 font-mono text-xs font-bold tracking-wider ${
                  subtitle.speaker === 'RED-EYE ENTITY'
                    ? 'text-red-400'
                    : subtitle.speaker === 'ZERO AI'
                    ? 'text-cyan-300'
                    : subtitle.speaker === 'NARRATOR'
                    ? 'text-amber-300'
                    : subtitle.speaker === 'DR. MAYA' || subtitle.speaker === 'CITIZEN'
                    ? 'text-fuchsia-300'
                    : subtitle.speaker === 'SYSTEM'
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }`}
              >
                [{subtitle.speaker}]
              </span>
              <span className="text-sm md:text-base font-medium text-white leading-snug">
                {subtitle.text}
              </span>
              {onSkipLine && (
                <button
                  onClick={onSkipLine}
                  className="ml-3 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400 hover:border-cyan-400 hover:text-cyan-200 transition"
                  title="Advance current line"
                >
                  NEXT &rsaquo;
                </button>
              )}
            </div>
          )}
        </div>

        <div className="hidden md:block w-44" />
      </div>
    </div>
  );
}
