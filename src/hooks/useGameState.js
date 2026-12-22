import { useCallback, useEffect, useRef, useState } from 'react';
import { TICK_INTERVAL_MS } from '../game/constants';
import {
  completeTask,
  createInitialGameState,
  handleDistractions,
  postponeTask,
  reprioritizeTasks,
  startTask,
  takeBreak,
  tickGame,
  togglePause,
  workOnActiveTask,
} from '../game/gameEngine';
import {
  clearGameState,
  loadGameState,
  loadSettings,
  saveGameState,
  saveSettings,
} from '../utils/storage';

export function useGameState() {
  const [settings, setSettings] = useState(() => loadSettings());
  const [gameState, setGameState] = useState(() => loadGameState());
  const [screen, setScreen] = useState(() => {
    const saved = loadGameState();
    if (saved && saved.phase === 'playing') return 'game';
    if (saved && saved.phase === 'ended') return 'results';
    return 'intro';
  });

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Persist settings
  const updateSettings = useCallback((updater) => {
    setSettings((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveSettings(next);
      return next;
    });
  }, []);

  // Persist active game state on every change
  useEffect(() => {
    if (gameState) {
      saveGameState(gameState);
      if (gameState.phase === 'ended' && screen === 'game') {
        setScreen('results');
      }
    }
  }, [gameState, screen]);

  // Main real-time simulation loop
  useEffect(() => {
    if (screen !== 'game' || !gameState || gameState.phase !== 'playing' || gameState.isPaused) {
      return;
    }

    const interval = setInterval(() => {
      const secsPerHour = settingsRef.current.secondsPerVirtualHour || 10;
      const virtualMinsPerSecond = 60 / secsPerHour;
      const deltaVirtualMinutes = (virtualMinsPerSecond * TICK_INTERVAL_MS) / 1000;

      setGameState((prev) => {
        if (!prev || prev.phase !== 'playing' || prev.isPaused) return prev;
        return tickGame(prev, deltaVirtualMinutes);
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [screen, gameState?.phase, gameState?.isPaused]);

  const startNewMission = useCallback(() => {
    const fresh = createInitialGameState();
    setGameState(fresh);
    saveGameState(fresh);
    setScreen('game');
  }, []);

  const resumeSavedMission = useCallback(() => {
    if (!gameState) {
      startNewMission();
      return;
    }
    setScreen(gameState.phase === 'ended' ? 'results' : 'game');
  }, [gameState, startNewMission]);

  const returnToIntro = useCallback(() => {
    setGameState((prev) => (prev ? { ...prev, isPaused: true } : prev));
    setScreen('intro');
  }, []);

  const restartMission = useCallback(() => {
    clearGameState();
    const fresh = createInitialGameState();
    setGameState(fresh);
    saveGameState(fresh);
    setScreen('game');
  }, []);

  const actions = {
    togglePause: useCallback(() => setGameState((s) => (s ? togglePause(s) : s)), []),
    startTask: useCallback((taskId) => setGameState((s) => (s ? startTask(s, taskId) : s)), []),
    workOnActiveTask: useCallback(() => setGameState((s) => (s ? workOnActiveTask(s) : s)), []),
    completeTask: useCallback((taskId) => setGameState((s) => (s ? completeTask(s, taskId) : s)), []),
    postponeTask: useCallback((taskId) => setGameState((s) => (s ? postponeTask(s, taskId) : s)), []),
    takeBreak: useCallback(() => setGameState((s) => (s ? takeBreak(s) : s)), []),
    reprioritizeTasks: useCallback(
      (strategy) => setGameState((s) => (s ? reprioritizeTasks(s, strategy) : s)),
      []
    ),
    handleDistractions: useCallback(
      () => setGameState((s) => (s ? handleDistractions(s) : s)),
      []
    ),
  };

  return {
    screen,
    setScreen,
    gameState,
    settings,
    updateSettings,
    hasSavedGame: Boolean(gameState && gameState.phase === 'playing'),
    startNewMission,
    resumeSavedMission,
    returnToIntro,
    restartMission,
    actions,
  };
}
