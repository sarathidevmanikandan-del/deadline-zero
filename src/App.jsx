import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';

import { CHAPTERS, STORY_SEQUENCES } from './game/storyData';
import { DIRECTED_SCENES, NPC_DIALOGUES, SCENE_MOODS } from './game/storyDirector';
import { MISSIONS, getActiveMissionTarget } from './game/missions';
import { soundEngine } from './audio/SoundEngine';
import PlayerController from './components/PlayerController';
import World2045 from './components/World2045';
import OpenWorldCity from './components/OpenWorldCity';
import ZeroAndAnomaly from './components/ZeroAndAnomaly';
import VirtualLab07 from './components/VirtualLab07';
import MissionWaypoint3D from './components/MissionWaypoint3D';
import GameHUD from './components/GameHUD';
import ZeroCommsModal from './components/ZeroCommsModal';
import FinalRedEyeOverlay from './components/FinalRedEyeOverlay';

const SAVE_KEY = 'deadline_zero_save_v1';
const INITIAL_OVERRIDES = { alpha: false, beta: false, gamma: false };

function NavigationTracker({
  playerPosRef,
  playerYawRef,
  missionId,
  overrides,
  chapter,
  cutsceneMode,
  onNavUpdate,
  onMissionAutoArrive,
  onNearChange,
}) {
  const lastNear = useRef(null);
  const frameCount = useRef(0);

  useFrame(() => {
    const p = playerPosRef.current;
    const target = getActiveMissionTarget(missionId, overrides);
    const dx = target[0] - p.x;
    const dz = target[2] - p.z;
    const dist = Math.hypot(dx, dz);

    const targetAngle = Math.atan2(dx, -dz);
    const camForwardAngle = -playerYawRef.current;
    let rel = targetAngle - camForwardAngle;
    while (rel < -Math.PI) rel += Math.PI * 2;
    while (rel > Math.PI) rel -= Math.PI * 2;
    const angleDeg = (rel * 180) / Math.PI;

    frameCount.current += 1;
    if (frameCount.current % 3 === 0) {
      onNavUpdate({ x: p.x, z: p.z }, playerYawRef.current, angleDeg, dist);
    }

    const currentM = MISSIONS.find((m) => m.id === missionId);
    if (!cutsceneMode && currentM?.autoCompleteOnArrive && dist <= currentM.arrivalRadius) {
      onMissionAutoArrive(missionId);
    }

    let next = null;
    if (p.distanceTo(new THREE.Vector3(-4.5, 0.5, 25)) < 3.2) {
      next = 'npcMaya';
    } else if (p.distanceTo(new THREE.Vector3(6.2, 0.5, 23)) < 3.2) {
      next = 'npcCitizen';
    } else if (p.distanceTo(new THREE.Vector3(0, 0.5, 6.0)) < 3.0 && missionId === 2) {
      next = 'door';
    } else if (p.distanceTo(new THREE.Vector3(0, 0.5, -2.5)) < 3.2) {
      next = 'workstation';
    } else if (p.distanceTo(new THREE.Vector3(-5.5, 0.5, -3)) < 3.4 && chapter >= 2) {
      next = 'holoTable';
    } else if (p.distanceTo(new THREE.Vector3(-2.3, 0.5, -18)) < 3.2 && chapter === 4 && !overrides.beta) {
      next = 'nodeBeta';
    } else if (p.distanceTo(new THREE.Vector3(2.3, 0.5, -27)) < 3.2 && chapter === 4 && !overrides.gamma) {
      next = 'nodeGamma';
    } else if (p.distanceTo(new THREE.Vector3(0, 0.5, -43)) < 5.5 && chapter === 5) {
      next = 'anomaly';
    } else if (p.distanceTo(new THREE.Vector3(0, 0.5, -51)) < 3.2 && chapter === 6) {
      next = 'portal';
    }

    if (next !== lastNear.current) {
      lastNear.current = next;
      onNearChange(next);
    }
  });

  return null;
}

export default function App() {
  const [screen, setScreen] = useState('menu');
  const [chapter, setChapter] = useState(1);
  const [missionId, setMissionId] = useState(1);
  const [doorOpen, setDoorOpen] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(300);
  const [overrides, setOverrides] = useState(INITIAL_OVERRIDES);
  const [isSitting, setIsSitting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [commsOpen, setCommsOpen] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [muted, setMuted] = useState(false);
  const [subtitle, setSubtitle] = useState(null);
  const [crashOverlay, setCrashOverlay] = useState(false);
  const [lightsFlicker, setLightsFlicker] = useState(false);
  const [countdownExpired, setCountdownExpired] = useState(false);
  const [finalOverlay, setFinalOverlay] = useState(false);
  const [nearTarget, setNearTarget] = useState(null);
  const [cutsceneMode, setCutsceneMode] = useState(false);
  const [cutsceneCamera, setCutsceneCamera] = useState(null);
  const [scriptedWaypoint, setScriptedWaypoint] = useState(null);
  const [scriptedLookAt, setScriptedLookAt] = useState(null);
  const [scriptedAnim, setScriptedAnim] = useState(null);
  const [isTalking, setIsTalking] = useState(false);
  const [teleportTarget, setTeleportTarget] = useState(null);
  const [hasSave, setHasSave] = useState(false);
  const [missionToast, setMissionToast] = useState(null);

  const [hudPos, setHudPos] = useState({ x: 0, z: 14.5 });
  const [hudYaw, setHudYaw] = useState(0);
  const [navAngleDeg, setNavAngleDeg] = useState(0);
  const [navDistance, setNavDistance] = useState(0);

  const playerPosRef = useRef(new THREE.Vector3(0, 1.2, 14.5));
  const playerYawRef = useRef(0);
  const sequenceRunId = useRef(0);
  const toastTimer = useRef(null);
  const portalEnteredRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) setHasSave(true);
    } catch {
      // Ignore
    }
  }, []);

  const showToast = useCallback((title, sub = '') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setMissionToast({ title, subtitle: sub });
    toastTimer.current = setTimeout(() => setMissionToast(null), 2600);
  }, []);

  const cancelAllDialogues = useCallback(() => {
    sequenceRunId.current += 1;
    soundEngine.stopSpeech();
    setSubtitle(null);
    setIsTalking(false);
  }, []);

  /**
   * Reliable sequential dialogue player: awaits each line's audio completion
   * so no sentence is ever cut off or skipped automatically.
   */
  const playSimpleLines = useCallback(async (lines, onDone) => {
    const runId = ++sequenceRunId.current;
    for (const line of lines) {
      if (sequenceRunId.current !== runId) return;
      setSubtitle({ speaker: line.speaker, text: line.text });
      setIsTalking(line.speaker === 'ALEX');
      await soundEngine.speakAsync(line.text, line.speaker);
    }
    if (sequenceRunId.current !== runId) return;
    setSubtitle(null);
    setIsTalking(false);
    onDone?.();
  }, []);

  const saveGame = useCallback(
    (ch = chapter, time = timeRemaining, ov = overrides, mId = missionId) => {
      try {
        localStorage.setItem(
          SAVE_KEY,
          JSON.stringify({
            chapter: ch,
            missionId: mId,
            timeRemaining: time,
            overrides: ov,
            subtitlesEnabled,
          })
        );
        setHasSave(true);
      } catch {
        // Ignore
      }
    },
    [chapter, timeRemaining, overrides, missionId, subtitlesEnabled]
  );

  const runDirectedScene = useCallback(
    async (sceneId) => {
      const scene = DIRECTED_SCENES[sceneId];
      if (!scene) return;

      const runId = ++sequenceRunId.current;
      soundEngine.stopSpeech();

      setChapter(scene.chapter);
      setCutsceneMode(true);
      setCutsceneCamera(scene.camera);
      setScriptedWaypoint(scene.waypoint || null);
      setScriptedLookAt(scene.lookAt || null);
      setScriptedAnim(scene.anim || 'idle');

      if (scene.sfx === 'crash') {
        soundEngine.playCrash();
        setCrashOverlay(true);
        setLightsFlicker(true);
        setTimeout(() => setLightsFlicker(false), 1800);
        setTimeout(() => setCrashOverlay(false), 3200);
      } else if (scene.sfx === 'interact') {
        soundEngine.playInteract();
      } else if (scene.sfx === 'portal') {
        soundEngine.playPortal();
      }

      for (const beat of scene.dialogue) {
        if (sequenceRunId.current !== runId) return;
        setSubtitle({ speaker: beat.speaker, text: beat.text });
        if (beat.camera) setCutsceneCamera(beat.camera);
        if (beat.anim) setScriptedAnim(beat.anim);
        setIsTalking(beat.speaker === 'ALEX');
        await soundEngine.speakAsync(beat.text, beat.speaker);
      }

      if (sequenceRunId.current !== runId) return;
      setSubtitle(null);
      setIsTalking(false);

      const next = scene.nextScene;
      if (next && DIRECTED_SCENES[next]) {
        runDirectedScene(next);
      } else if (next === 'GAMEPLAY_OFFICE_EXPLORE') {
        setCutsceneMode(false);
        setCutsceneCamera(null);
        setScriptedWaypoint(null);
        setScriptedLookAt(null);
        setScriptedAnim(null);
        setMissionId(1);
      } else if (next === 'GAMEPLAY_COUNTDOWN') {
        setCutsceneMode(false);
        setCutsceneCamera(null);
        setScriptedWaypoint(null);
        setScriptedLookAt(null);
        setScriptedAnim(null);
        setChapter(4);
        setMissionId(6);
        setTimeRemaining(300);
        showToast('MISSION UPDATED', 'MISSION 06: FOLLOW THE SIGNAL');
        saveGame(4, 300, overrides, 6);
        playSimpleLines(STORY_SEQUENCES.chapter4Start);
      } else if (next === 'GAMEPLAY_PORTAL') {
        setCutsceneMode(false);
        setCutsceneCamera(null);
        setScriptedWaypoint(null);
        setScriptedLookAt(null);
        setScriptedAnim(null);
        setChapter(6);
        setMissionId(8);
        showToast('MISSION UPDATED', 'MISSION 08: INVESTIGATE THE PORTAL');
        saveGame(6, timeRemaining, overrides, 8);
        soundEngine.playPortal();
        playSimpleLines(STORY_SEQUENCES.chapter6Portal);
      } else if (next === 'FINAL_RED_EYE') {
        setFinalOverlay(true);
      }
    },
    [overrides, playSimpleLines, saveGame, showToast, timeRemaining]
  );

  const startChapter = useCallback(
    (targetCh) => {
      soundEngine.init();
      soundEngine.setMuted(false);
      setMuted(false);
      cancelAllDialogues();
      portalEnteredRef.current = false;
      setFinalOverlay(false);
      setCountdownExpired(false);
      setCrashOverlay(false);
      setLightsFlicker(false);
      setIsSitting(false);
      setIsPaused(false);
      setChapter(targetCh);
      setScreen('playing');

      if (targetCh === 1) {
        setTimeRemaining(300);
        setOverrides(INITIAL_OVERRIDES);
        setDoorOpen(false);
        setMissionId(1);
        setTeleportTarget([0, 1.2, 14.5]);
        setCutsceneMode(true);
        setCutsceneCamera({ position: [13, 11, 21], lookAt: [0, 7, -14] });
        playSimpleLines(STORY_SEQUENCES.intro, () => {
          setCutsceneMode(false);
          setCutsceneCamera(null);
          showToast('MISSION 01 STARTED', 'Explore Sector 07 or cross the sky-bridge to your office.');
        });
      } else if (targetCh === 2) {
        setDoorOpen(true);
        setMissionId(4);
        setTeleportTarget([0, 1.2, -1.55]);
        runDirectedScene('SCENE_03_CRASH');
      } else if (targetCh === 3) {
        setDoorOpen(true);
        setMissionId(5);
        setTeleportTarget([-2.0, 1.2, -2.0]);
        runDirectedScene('SCENE_04_ZERO_WALK');
      } else if (targetCh === 4) {
        setDoorOpen(true);
        setTimeRemaining(300);
        setOverrides(INITIAL_OVERRIDES);
        setMissionId(6);
        setTeleportTarget([0, 1.2, -5]);
        setCutsceneMode(false);
        playSimpleLines(STORY_SEQUENCES.chapter4Start);
      } else if (targetCh === 5) {
        setDoorOpen(true);
        setOverrides({ alpha: true, beta: true, gamma: true });
        setMissionId(7);
        setTeleportTarget([0, 1.2, -35.5]);
        runDirectedScene('SCENE_05_ANOMALY_CONFRONT');
      } else if (targetCh === 6) {
        setDoorOpen(true);
        setOverrides({ alpha: true, beta: true, gamma: true });
        setMissionId(8);
        setTeleportTarget([0, 1.2, -41]);
        setCutsceneMode(false);
        playSimpleLines(STORY_SEQUENCES.chapter6Portal);
      } else if (targetCh === 7) {
        setMissionId(10);
        setTeleportTarget([50, 1.2, 0]);
        runDirectedScene('SCENE_07_TWIST');
      }
    },
    [cancelAllDialogues, playSimpleLines, runDirectedScene, showToast]
  );

  const continueGame = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return startChapter(1);
      const saved = JSON.parse(raw);
      setSubtitlesEnabled(saved.subtitlesEnabled ?? true);
      startChapter(saved.chapter || 1);
      if (saved.missionId) setMissionId(saved.missionId);
      if (saved.timeRemaining) setTimeRemaining(saved.timeRemaining);
      if (saved.overrides) setOverrides(saved.overrides);
    } catch {
      startChapter(1);
    }
  };

  useEffect(() => {
    if (screen !== 'playing' || isPaused || countdownExpired || chapter < 4 || chapter >= 7) return;
    const id = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setCountdownExpired(true);
          return 0;
        }
        if (prev <= 30) soundEngine.playCountdownTick(true);
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [screen, isPaused, countdownExpired, chapter]);

  const handleMissionAutoArrive = useCallback(
    (arrivedId) => {
      if (arrivedId === 1) {
        soundEngine.playInteract();
        setMissionId(2);
        showToast('OBJECTIVE REACHED', 'NEXT: Open the office glass door [E]');
      } else if (arrivedId === 3) {
        soundEngine.playInteract();
        setMissionId(4);
        showToast('OBJECTIVE REACHED', 'NEXT: Interact with the computer [E]');
      } else if (arrivedId === 8) {
        soundEngine.playInteract();
        setMissionId(9);
        showToast('OBJECTIVE REACHED', 'NEXT: Enter the Portal [E]');
      }
    },
    [showToast]
  );

  const handlePortalEnter = useCallback(() => {
    if (portalEnteredRef.current || chapter !== 6) return;
    portalEnteredRef.current = true;
    soundEngine.playPortal();
    showToast('MISSION COMPLETED', 'Entering Virtual Lab 07...');
    startChapter(7);
  }, [chapter, showToast, startChapter]);

  useEffect(() => {
    if (screen !== 'playing') return;

    const onKeyDown = (e) => {
      if (e.code === 'Escape') {
        if (commsOpen) setCommsOpen(false);
        else setIsPaused((p) => !p);
        return;
      }

      if (isPaused || cutsceneMode || countdownExpired || finalOverlay) return;

      if (e.code === 'KeyT' && chapter >= 3 && chapter < 7) {
        setCommsOpen((o) => !o);
        return;
      }

      if (e.code === 'KeyC' && nearTarget === 'workstation') {
        soundEngine.playInteract();
        setIsSitting((s) => !s);
        return;
      }

      if (e.code === 'KeyE') {
        if (nearTarget === 'npcMaya' || nearTarget === 'npcCitizen') {
          soundEngine.playInteract();
          playSimpleLines(NPC_DIALOGUES[nearTarget]);
        } else if (nearTarget === 'door' && missionId === 2) {
          soundEngine.playInteract();
          setDoorOpen(true);
          setMissionId(3);
          showToast('MISSION COMPLETED', 'NEXT: Go to your computer workstation');
        } else if (nearTarget === 'workstation') {
          soundEngine.playInteract();
          if (chapter === 1) {
            setMissionId(5);
            showToast('MISSION UPDATED', 'System Malfunction — Investigating...');
            runDirectedScene('SCENE_03_CRASH');
          } else if (chapter === 4 && !overrides.alpha) {
            const next = { ...overrides, alpha: true };
            setOverrides(next);
            showToast('OBJECTIVE REACHED', 'Node Alpha Overridden — Follow signal to Node Beta');
            playSimpleLines([{ speaker: 'SYSTEM', text: 'Override node Alpha activated.' }], () => {
              saveGame(4, timeRemaining, next, 6);
              if (next.alpha && next.beta && next.gamma) {
                setMissionId(7);
                runDirectedScene('SCENE_05_ANOMALY_CONFRONT');
              }
            });
          }
        } else if (nearTarget === 'holoTable' && chapter >= 2 && chapter <= 3) {
          runDirectedScene('SCENE_04_ZERO_WALK');
        } else if (nearTarget === 'nodeBeta' && chapter === 4 && !overrides.beta) {
          soundEngine.playInteract();
          const next = { ...overrides, beta: true };
          setOverrides(next);
          showToast('OBJECTIVE REACHED', 'Subject Archive Overridden — Proceed to Node Gamma');
          playSimpleLines(STORY_SEQUENCES.chapter4Corridor, () => {
            if (next.alpha && next.beta && next.gamma) {
              setMissionId(7);
              runDirectedScene('SCENE_05_ANOMALY_CONFRONT');
            }
          });
        } else if (nearTarget === 'nodeGamma' && chapter === 4 && !overrides.gamma) {
          soundEngine.playInteract();
          const next = { ...overrides, gamma: true };
          setOverrides(next);
          showToast('MISSION COMPLETED', 'All 3 Nodes Stabilized — Enter Anomaly Chamber');
          playSimpleLines([{ speaker: 'SYSTEM', text: 'Neural relay Gamma stabilized.' }], () => {
            if (next.alpha && next.beta && next.gamma) {
              setMissionId(7);
              runDirectedScene('SCENE_05_ANOMALY_CONFRONT');
            }
          });
        } else if (nearTarget === 'anomaly' && chapter === 5) {
          runDirectedScene('SCENE_05_ANOMALY_CONFRONT');
        } else if (nearTarget === 'portal' && chapter === 6) {
          handlePortalEnter();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    isPaused,
    cutsceneMode,
    countdownExpired,
    finalOverlay,
    commsOpen,
    nearTarget,
    missionId,
    chapter,
    overrides,
    timeRemaining,
    runDirectedScene,
    playSimpleLines,
    saveGame,
    showToast,
    handlePortalEnter,
  ]);

  const activeMission = useMemo(
    () => MISSIONS.find((m) => m.id === missionId) || MISSIONS[0],
    [missionId]
  );

  const activeTarget = useMemo(
    () => getActiveMissionTarget(missionId, overrides),
    [missionId, overrides]
  );

  const interactionPrompt = useMemo(() => {
    if (nearTarget === 'npcMaya') return '[E] TALK TO DR. MAYA';
    if (nearTarget === 'npcCitizen') return '[E] TALK TO MARCUS';
    if (nearTarget === 'door' && missionId === 2) return '[E] OPEN DOOR';
    if (nearTarget === 'workstation') {
      if (chapter === 1) return '[E] INTERACT WITH COMPUTER';
      if (chapter === 4 && !overrides.alpha) return '[E] OVERRIDE NODE ALPHA';
      return '[C] SIT / STAND';
    }
    if (nearTarget === 'holoTable' && chapter >= 2 && chapter <= 3) return '[E] TALK TO ZERO';
    if (nearTarget === 'nodeBeta' && chapter === 4 && !overrides.beta) return '[E] OVERRIDE NODE BETA';
    if (nearTarget === 'nodeGamma' && chapter === 4 && !overrides.gamma) return '[E] STABILIZE NODE GAMMA';
    if (nearTarget === 'anomaly' && chapter === 5) return '[E] CONFRONT RED-EYE ANOMALY';
    if (nearTarget === 'portal' && chapter === 6) return '[E] ENTER PORTAL';
    return null;
  }, [nearTarget, missionId, chapter, overrides]);

  const mood = SCENE_MOODS[chapter] || SCENE_MOODS[1];

  if (screen === 'menu') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1e3a8a] via-[#312e81] to-[#0f172a] px-6 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.28)_0%,rgba(217,70,239,0.16)_45%,transparent_75%)] pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="font-mono text-xs tracking-[0.45em] text-cyan-200 mb-3">
            2045 // OPEN-WORLD 3D CINEMATIC STORY GAME
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-[0.2em] text-transparent bg-clip-text bg-gradient-to-b from-white via-cyan-200 to-fuchsia-400 drop-shadow-[0_0_28px_rgba(56,189,248,0.5)]">
            DEADLINE ZERO
          </h1>
          <p className="mt-4 text-sm md:text-base text-slate-100 max-w-xl mx-auto">
            Explore the 2045 Sector 07 open-world plaza, talk to citizens with unique voices,
            investigate the ZERO AI malfunction, race the 5-minute countdown, and uncover Virtual Lab 07.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => startChapter(1)}
              className="rounded border border-cyan-300 bg-cyan-500/30 px-8 py-3 font-mono text-sm font-bold tracking-widest text-white hover:bg-cyan-500/45 transition shadow-lg shadow-cyan-950/50"
            >
              NEW GAME
            </button>
            {hasSave && (
              <button
                onClick={continueGame}
                className="rounded border border-emerald-400 bg-emerald-500/25 px-8 py-3 font-mono text-sm font-bold tracking-widest text-emerald-100 hover:bg-emerald-500/40 transition"
              >
                CONTINUE
              </button>
            )}
            <button
              onClick={() => setSubtitlesEnabled((s) => !s)}
              className="rounded border border-purple-300/60 bg-slate-900/80 px-5 py-3 font-mono text-xs tracking-widest text-purple-100 hover:border-cyan-400 transition"
            >
              ENGLISH SUBTITLES: {subtitlesEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="mt-10 border-t border-slate-600/80 pt-6">
            <div className="font-mono text-[11px] tracking-widest text-cyan-200 mb-3">
              CHAPTER SELECT
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {CHAPTERS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => startChapter(c.id)}
                  className="rounded border border-slate-500 bg-slate-900/75 px-3 py-1.5 font-mono text-xs text-slate-100 hover:border-cyan-400 hover:text-cyan-300 transition"
                >
                  {c.code}: {c.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-[#1e3a8a]">
      <Canvas
        shadows
        gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.25 }}
        camera={{ fov: 54, near: 0.1, far: 260 }}
      >
        <color attach="background" args={[mood.bg]} />
        <fog attach="fog" args={[mood.fogColor, mood.fogNear, mood.fogFar]} />

        <hemisphereLight args={['#bae6fd', '#312e81', 0.85]} />
        <ambientLight
          color={mood.ambientColor}
          intensity={lightsFlicker ? 0.25 : mood.ambientIntensity}
        />
        <directionalLight
          castShadow
          position={[14, 26, 20]}
          intensity={lightsFlicker ? 0.4 : mood.dirIntensity}
          color={mood.dirColor}
        />

        <Physics gravity={[0, -14, 0]}>
          <World2045
            chapter={chapter}
            timeRemaining={timeRemaining}
            overrides={overrides}
            lightsFlicker={lightsFlicker}
            doorOpen={doorOpen}
          />
          <OpenWorldCity nearTarget={nearTarget} />
          <ZeroAndAnomaly chapter={chapter} nearTarget={nearTarget} />
          <VirtualLab07 active={chapter === 7} />

          <MissionWaypoint3D
            target={activeTarget}
            color={chapter >= 5 ? '#fb923c' : '#facc15'}
            visible={!cutsceneMode && chapter < 7}
          />

          <PlayerController
            playerPosRef={playerPosRef}
            playerYawRef={playerYawRef}
            teleportTarget={teleportTarget}
            onTeleportHandled={() => setTeleportTarget(null)}
            cutsceneMode={cutsceneMode}
            cutsceneCamera={cutsceneCamera}
            scriptedWaypoint={scriptedWaypoint}
            scriptedLookAt={scriptedLookAt}
            scriptedAnim={scriptedAnim}
            isSitting={isSitting}
            isTalking={isTalking}
            isPaused={isPaused || commsOpen || countdownExpired || finalOverlay}
            dissolve={chapter === 7}
            onPortalEnter={handlePortalEnter}
          />
        </Physics>

        <NavigationTracker
          playerPosRef={playerPosRef}
          playerYawRef={playerYawRef}
          missionId={missionId}
          overrides={overrides}
          chapter={chapter}
          cutsceneMode={cutsceneMode}
          onNavUpdate={(pos, yaw, deg, dist) => {
            setHudPos(pos);
            setHudYaw(yaw);
            setNavAngleDeg(deg);
            setNavDistance(dist);
          }}
          onMissionAutoArrive={handleMissionAutoArrive}
          onNearChange={setNearTarget}
        />
      </Canvas>

      <GameHUD
        mission={activeMission}
        chapter={chapter}
        timeRemaining={timeRemaining}
        overrides={overrides}
        subtitle={subtitle}
        subtitlesEnabled={subtitlesEnabled}
        onToggleSubtitles={() => setSubtitlesEnabled((s) => !s)}
        muted={muted}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundEngine.setMuted(next);
        }}
        onPause={() => setIsPaused(true)}
        onOpenComms={() => setCommsOpen(true)}
        crashOverlay={crashOverlay}
        countdownExpired={countdownExpired}
        onRetryChapter4={() => startChapter(4)}
        cutsceneMode={cutsceneMode}
        playerPos={hudPos}
        targetPos={activeTarget}
        playerYaw={hudYaw}
        navAngleDeg={navAngleDeg}
        navDistance={navDistance}
        interactionPrompt={interactionPrompt}
        missionToast={missionToast}
        alexCondition={chapter >= 5 ? 78 : chapter >= 4 ? 92 : 100}
        onSkipLine={() => soundEngine.stopSpeech()}
      />

      <ZeroCommsModal
        open={commsOpen}
        onClose={() => setCommsOpen(false)}
        chapter={chapter}
        timeRemaining={timeRemaining}
        objective={activeMission?.description || ''}
        onSpeakReply={(text, speaker) => {
          setSubtitle({ speaker, text });
          soundEngine.speak(text, speaker);
        }}
      />

      {isPaused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-cyan-400/50 bg-slate-950 p-6 text-center shadow-2xl">
            <h2 className="font-mono text-2xl font-bold tracking-[0.25em] text-cyan-300">PAUSED</h2>
            <div className="mt-6 flex flex-col gap-3 font-mono text-sm">
              <button
                onClick={() => setIsPaused(false)}
                className="rounded border border-cyan-500 bg-cyan-500/20 py-2.5 text-cyan-200 hover:bg-cyan-500/35 transition"
              >
                RESUME
              </button>
              <button
                onClick={() => {
                  saveGame();
                  setIsPaused(false);
                }}
                className="rounded border border-emerald-500/60 bg-emerald-500/15 py-2.5 text-emerald-200 hover:bg-emerald-500/30 transition"
              >
                SAVE PROGRESS
              </button>
              <button
                onClick={() => startChapter(chapter)}
                className="rounded border border-slate-700 bg-slate-900 py-2.5 text-slate-300 hover:border-cyan-500/50 transition"
              >
                RESTART CHAPTER
              </button>
              <button
                onClick={() => {
                  cancelAllDialogues();
                  setIsPaused(false);
                  setScreen('menu');
                }}
                className="rounded border border-red-500/40 bg-red-950/30 py-2.5 text-red-300 hover:bg-red-900/40 transition"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      <FinalRedEyeOverlay
        visible={finalOverlay}
        onReplay={() => startChapter(1)}
        onMainMenu={() => {
          cancelAllDialogues();
          setFinalOverlay(false);
          setScreen('menu');
        }}
      />
    </div>
  );
}
