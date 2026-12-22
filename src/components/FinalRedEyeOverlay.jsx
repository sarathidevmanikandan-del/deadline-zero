import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/SoundEngine';

/**
 * Final 7-Step Ending Sequence:
 * 1. Final Message ("EVERY SECOND HAS A CONSEQUENCE..." etc.)
 * 2. Fade to black + "DEADLINE ZERO"
 * 3. Automatically play complete original 2:16 /final.mp4 with original audio & English subtitles
 * 4. After video finishes: "SIMULATION 001 COMPLETED. WHAT WILL YOU CHOOSE NEXT?" + PLAY AGAIN / RETURN TO MAIN MENU
 */
export default function FinalRedEyeOverlay({ visible, onReplay, onMainMenu }) {
  const [phase, setPhase] = useState('message'); // 'message' | 'title' | 'video' | 'ended'
  const videoRef = useRef(null);

  useEffect(() => {
    if (!visible) {
      setPhase('message');
      return;
    }

    soundEngine.setMuted(true);

    const tTitle = setTimeout(() => setPhase('title'), 5200);
    const tVideo = setTimeout(() => setPhase('video'), 8200);

    return () => {
      clearTimeout(tTitle);
      clearTimeout(tVideo);
    };
  }, [visible]);

  useEffect(() => {
    if (phase === 'video' && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  }, [phase]);

  if (!visible) return null;

  const handleRestart = () => {
    soundEngine.setMuted(false);
    onReplay?.();
  };

  const handleMenu = () => {
    soundEngine.setMuted(false);
    onMainMenu?.();
  };

  if (phase === 'message') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 px-6 text-center">
        <div className="max-w-3xl space-y-6 font-mono">
          <p className="text-xl md:text-3xl font-semibold tracking-[0.2em] text-cyan-300">
            &ldquo;EVERY SECOND HAS A CONSEQUENCE.&rdquo;
          </p>
          <p className="text-xl md:text-3xl font-semibold tracking-[0.2em] text-amber-300">
            &ldquo;EVERY CHOICE DEFINES YOUR FUTURE.&rdquo;
          </p>
          <p className="text-xl md:text-3xl font-bold tracking-[0.2em] text-red-400">
            &ldquo;THE REAL DEADLINE IS YOUR LAST CHANCE TO CHANGE.&rdquo;
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'title') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center">
        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute h-48 w-48 rounded-full bg-red-600/25 blur-3xl animate-pulse" />
          <svg viewBox="0 0 240 140" className="h-32 w-56 drop-shadow-[0_0_25px_rgba(239,68,68,0.9)]">
            <path d="M15,70 Q120,-10 225,70 Q120,150 15,70 Z" fill="#090203" stroke="#991b1b" strokeWidth="3" />
            <circle cx="120" cy="70" r="38" fill="#450a0a" stroke="#ef4444" strokeWidth="2.5" />
            <circle cx="120" cy="70" r="24" fill="none" stroke="#f87171" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="120" cy="70" r="12" fill="#ff1a1a" />
            <circle cx="120" cy="70" r="5" fill="#ffffff" />
          </svg>
        </div>
        <h1 className="font-mono text-4xl md:text-6xl font-black tracking-[0.25em] text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200 to-red-500">
          DEADLINE ZERO
        </h1>
      </div>
    );
  }

  if (phase === 'video') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black">
        <video
          ref={videoRef}
          src="/final.mp4"
          controls
          autoPlay
          playsInline
          onEnded={() => setPhase('ended')}
          className="h-full w-full object-contain bg-black"
        >
          <track kind="subtitles" src="/final.vtt" srcLang="en" label="English" default />
        </video>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-6 text-center">
      <div className="space-y-4 font-mono">
        <p className="text-2xl md:text-4xl font-bold tracking-[0.25em] text-white">
          SIMULATION 001 COMPLETED.
        </p>
        <p className="text-lg md:text-2xl tracking-[0.22em] text-cyan-300">
          WHAT WILL YOU CHOOSE NEXT?
        </p>
        <div className="pt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={handleRestart}
            className="rounded border border-cyan-400 bg-cyan-500/25 px-7 py-3 text-sm font-bold tracking-widest text-cyan-100 hover:bg-cyan-500/40 transition"
          >
            PLAY AGAIN
          </button>
          <button
            onClick={handleMenu}
            className="rounded border border-slate-600 bg-slate-900 px-7 py-3 text-sm font-bold tracking-widest text-slate-200 hover:border-red-400 transition"
          >
            RETURN TO MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
