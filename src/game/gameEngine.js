import {
  BREAK_DURATION_MINUTES,
  BREAK_ENERGY_RESTORE,
  BREAK_FOCUS_RESTORE,
  FOCUS_BURST_ENERGY_COST,
  FOCUS_BURST_TIME_COST,
  FOCUS_BURST_WORK_MINUTES,
  GAME_STAGES,
  TASK_STATUS,
  TOTAL_DAY_MINUTES,
} from './constants';
import {
  createInitialTasks,
  evaluateDeadlines,
  isTaskCompletable,
  sortTasksByStrategy,
} from './taskManager';
import {
  calculatePostponeImpact,
  calculateTaskCompletionScore,
} from './scoring';
import {
  checkDeadlineAlerts,
  EVENT_TYPES,
  maybeTriggerRandomEvent,
} from './events';

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function getStageForMinute(virtualMinutes) {
  for (let i = GAME_STAGES.length - 1; i >= 0; i--) {
    if (virtualMinutes >= GAME_STAGES[i].startMinute) {
      return GAME_STAGES[i];
    }
  }
  return GAME_STAGES[0];
}

export function createInitialGameState() {
  return {
    phase: 'playing', // 'playing' | 'ended'
    isPaused: false,
    virtualMinutes: 0, // 0 = 8:00 AM, 720 = 8:00 PM
    currentLevel: 1,
    energy: 100,
    focus: 85,
    score: 0,
    tasks: createInitialTasks(),
    activeTaskId: null,
    sortStrategy: 'deadline',
    events: [
      {
        id: 'evt-morning-brief',
        type: EVENT_TYPES.SYSTEM_BOOST,
        title: 'Mission Initialized — 08:00 AM',
        description:
          'You have 12 virtual hours until Deadline Zero (8:00 PM). Prioritize high-impact tasks early.',
        timestampMinutes: 0,
        resolved: true,
      },
    ],
    triggeredEventKeys: [],
    alertedDeadlineTaskIds: [],
    distractionsHandled: 0,
    breaksTaken: 0,
    lastFeedback: {
      id: Date.now(),
      type: 'info',
      message: 'Day started at 08:00 AM. Select a task to begin.',
    },
  };
}

function finalizeTaskCompletion(state, taskId) {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target || target.status === TASK_STATUS.COMPLETED || target.status === TASK_STATUS.MISSED) {
    return state;
  }

  const scoreBreakdown = calculateTaskCompletionScore(
    target,
    state.virtualMinutes,
    state.focus
  );

  const updatedTasks = state.tasks.map((t) =>
    t.id === taskId
      ? {
          ...t,
          progressMinutes: t.durationMinutes,
          status: TASK_STATUS.COMPLETED,
          completedAtMinutes: state.virtualMinutes,
        }
      : t
  );

  return {
    ...state,
    tasks: updatedTasks,
    activeTaskId: state.activeTaskId === taskId ? null : state.activeTaskId,
    score: state.score + scoreBreakdown.total,
    focus: clamp(state.focus + 4, 0, 100),
    events: [
      {
        id: `evt-complete-${taskId}-${Date.now()}`,
        type: EVENT_TYPES.SYSTEM_BOOST,
        title: `Completed: ${target.title}`,
        description: `+${scoreBreakdown.total} pts (Base ${scoreBreakdown.base}, Early +${scoreBreakdown.earlyBonus}).`,
        timestampMinutes: state.virtualMinutes,
        resolved: true,
      },
      ...state.events,
    ].slice(0, 30),
    lastFeedback: {
      id: Date.now(),
      type: 'success',
      message: `Completed "${target.title}" (+${scoreBreakdown.total} pts)!`,
    },
  };
}

/**
 * Advances simulation by deltaVirtualMinutes.
 */
export function tickGame(state, deltaVirtualMinutes) {
  if (state.phase !== 'playing' || state.isPaused || deltaVirtualMinutes <= 0) {
    return state;
  }

  const prevMinutes = state.virtualMinutes;
  const nextMinutes = Math.min(TOTAL_DAY_MINUTES, prevMinutes + deltaVirtualMinutes);
  const actualDelta = nextMinutes - prevMinutes;

  let nextState = {
    ...state,
    virtualMinutes: nextMinutes,
  };

  // Stage progression
  const stage = getStageForMinute(nextMinutes);
  if (stage.level !== nextState.currentLevel) {
    nextState.currentLevel = stage.level;
    nextState.events = [
      {
        id: `evt-stage-${stage.level}-${Date.now()}`,
        type: EVENT_TYPES.SYSTEM_BOOST,
        title: `${stage.code} — ${stage.name}`,
        description: stage.subtitle,
        timestampMinutes: nextMinutes,
        resolved: true,
      },
      ...nextState.events,
    ].slice(0, 30);
    nextState.lastFeedback = {
      id: Date.now(),
      type: 'info',
      message: `Entered ${stage.code}: ${stage.name}`,
    };
  }

  // Active distraction focus drain
  const activeDistractions = nextState.events.filter(
    (e) => e.type === EVENT_TYPES.DISTRACTION && !e.resolved
  );
  if (activeDistractions.length > 0) {
    const totalDrainPerHour = activeDistractions.reduce(
      (sum, d) => sum + (d.focusDrainPerHour || 15),
      0
    );
    const focusLoss = (totalDrainPerHour * actualDelta) / 60;
    nextState.focus = clamp(nextState.focus - focusLoss, 0, 100);
  }

  // Active task progress & energy consumption
  if (nextState.activeTaskId) {
    const activeTask = nextState.tasks.find((t) => t.id === nextState.activeTaskId);
    if (
      activeTask &&
      activeTask.status === TASK_STATUS.IN_PROGRESS &&
      nextState.energy > 0
    ) {
      // Focus affects work efficiency (0.75x at 0 focus up to 1.15x at 100 focus)
      const efficiency = 0.75 + (nextState.focus / 100) * 0.4;
      const progressGain = actualDelta * efficiency;
      const energyDrain = (actualDelta / 60) * 14; // ~14 energy per virtual hour

      nextState.energy = clamp(nextState.energy - energyDrain, 0, 100);
      const newProgress = Math.min(
        activeTask.durationMinutes,
        activeTask.progressMinutes + progressGain
      );

      nextState.tasks = nextState.tasks.map((t) =>
        t.id === activeTask.id ? { ...t, progressMinutes: newProgress } : t
      );

      if (newProgress >= activeTask.durationMinutes) {
        nextState = finalizeTaskCompletion(nextState, activeTask.id);
      } else if (nextState.energy <= 0) {
        nextState.energy = 0;
        nextState.lastFeedback = {
          id: Date.now(),
          type: 'warning',
          message: 'Energy depleted! Take a break to continue working efficiently.',
        };
      }
    }
  }

  // Evaluate missed deadlines
  const { updatedTasks, newlyMissedTasks } = evaluateDeadlines(
    nextState.tasks,
    nextMinutes
  );
  if (newlyMissedTasks.length > 0) {
    let scorePenalty = 0;
    let focusPenalty = 0;
    let energyPenalty = 0;
    const missedEvents = [];

    for (const missed of newlyMissedTasks) {
      scorePenalty += missed.penaltyPoints;
      focusPenalty += missed.focusImpactOnMiss || 10;
      energyPenalty += missed.energyImpactOnMiss || 0;
      missedEvents.push({
        id: `evt-miss-${missed.id}-${Date.now()}`,
        type: EVENT_TYPES.DEADLINE_ALERT,
        title: `Deadline Missed: ${missed.title}`,
        description: missed.consequence,
        timestampMinutes: nextMinutes,
        resolved: true,
      });
      if (nextState.activeTaskId === missed.id) {
        nextState.activeTaskId = null;
      }
    }

    nextState.tasks = updatedTasks;
    nextState.score = Math.max(0, nextState.score - scorePenalty);
    nextState.focus = clamp(nextState.focus - focusPenalty, 0, 100);
    nextState.energy = clamp(nextState.energy - energyPenalty, 0, 100);
    nextState.events = [...missedEvents, ...nextState.events].slice(0, 30);
    nextState.lastFeedback = {
      id: Date.now(),
      type: 'error',
      message: `Missed deadline for "${newlyMissedTasks[0].title}" (-${scorePenalty} pts)!`,
    };
  }

  // Check deadline alerts (within 45m)
  const { newAlerts, newAlertedIds } = checkDeadlineAlerts(
    nextState.tasks,
    nextMinutes,
    nextState.alertedDeadlineTaskIds
  );
  if (newAlerts.length > 0) {
    nextState.alertedDeadlineTaskIds = [
      ...nextState.alertedDeadlineTaskIds,
      ...newAlertedIds,
    ];
    nextState.events = [...newAlerts, ...nextState.events].slice(0, 30);
  }

  // Random interruptions & unexpected tasks
  const triggered = maybeTriggerRandomEvent(nextState, prevMinutes, nextMinutes);
  if (triggered) {
    nextState.triggeredEventKeys = [
      ...nextState.triggeredEventKeys,
      triggered.windowKey,
    ];
    if (triggered.newTask) {
      nextState.tasks = sortTasksByStrategy(
        [...nextState.tasks, triggered.newTask],
        nextState.sortStrategy
      );
    }
    nextState.events = [triggered.event, ...nextState.events].slice(0, 30);
    nextState.lastFeedback = {
      id: Date.now(),
      type: triggered.newTask ? 'warning' : 'warning',
      message: triggered.event.title,
    };
  }

  // Check end of day (8:00 PM) or all tasks done
  const allResolved = nextState.tasks.every(
    (t) => t.status === TASK_STATUS.COMPLETED || t.status === TASK_STATUS.MISSED
  );

  if (nextMinutes >= TOTAL_DAY_MINUTES || allResolved) {
    nextState.phase = 'ended';
    nextState.isPaused = true;
    nextState.activeTaskId = null;
  }

  return nextState;
}

/**
 * Starts or switches to a task.
 */
export function startTask(state, taskId) {
  if (state.phase !== 'playing') return state;
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  if (target.status === TASK_STATUS.COMPLETED || target.status === TASK_STATUS.MISSED) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'warning',
        message: 'That task is already finalized.',
      },
    };
  }

  if (state.energy <= 0) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'warning',
        message: 'Energy is at 0%! Take a break before starting a task.',
      },
    };
  }

  const updatedTasks = state.tasks.map((t) => {
    if (t.id === taskId) {
      return { ...t, status: TASK_STATUS.IN_PROGRESS };
    }
    if (t.status === TASK_STATUS.IN_PROGRESS) {
      return { ...t, status: TASK_STATUS.PENDING };
    }
    return t;
  });

  return {
    ...state,
    tasks: updatedTasks,
    activeTaskId: taskId,
    isPaused: false,
    lastFeedback: {
      id: Date.now(),
      type: 'info',
      message: `Started "${target.title}". Stay focused!`,
    },
  };
}

/**
 * Manual Focus Burst ("Work on Task" action in Decision Panel).
 */
export function workOnActiveTask(state) {
  if (state.phase !== 'playing') return state;

  if (state.energy < FOCUS_BURST_ENERGY_COST) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'warning',
        message: 'Not enough energy for a Focus Burst. Take a break first!',
      },
    };
  }

  let targetId = state.activeTaskId;
  let nextState = state;

  if (!targetId) {
    const firstAvailable = state.tasks.find(
      (t) => t.status === TASK_STATUS.PENDING || t.status === TASK_STATUS.IN_PROGRESS
    );
    if (!firstAvailable) {
      return {
        ...state,
        lastFeedback: {
          id: Date.now(),
          type: 'info',
          message: 'No pending tasks available to work on.',
        },
      };
    }
    nextState = startTask(state, firstAvailable.id);
    targetId = firstAvailable.id;
  }

  const target = nextState.tasks.find((t) => t.id === targetId);
  if (!target) return nextState;

  const newProgress = Math.min(
    target.durationMinutes,
    target.progressMinutes + FOCUS_BURST_WORK_MINUTES
  );

  nextState = {
    ...nextState,
    energy: clamp(nextState.energy - FOCUS_BURST_ENERGY_COST, 0, 100),
    tasks: nextState.tasks.map((t) =>
      t.id === targetId ? { ...t, progressMinutes: newProgress } : t
    ),
  };

  // Advance clock by FOCUS_BURST_TIME_COST using tickGame-like time step
  nextState = tickGame({ ...nextState, isPaused: false }, FOCUS_BURST_TIME_COST);

  if (newProgress >= target.durationMinutes) {
    nextState = finalizeTaskCompletion(nextState, targetId);
  } else {
    nextState.lastFeedback = {
      id: Date.now(),
      type: 'success',
      message: `Focus Burst on "${target.title}" (+${FOCUS_BURST_WORK_MINUTES}m progress).`,
    };
  }

  return nextState;
}

/**
 * Completes the specified task by spending remaining virtual time & energy.
 * Prevents impossible completion if time or energy is insufficient.
 */
export function completeTask(state, taskId) {
  if (state.phase !== 'playing') return state;
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target || target.status === TASK_STATUS.COMPLETED || target.status === TASK_STATUS.MISSED) {
    return state;
  }

  const remainingWork = Math.max(0, target.durationMinutes - target.progressMinutes);
  const requiredEnergy = Math.ceil((remainingWork / 60) * 14);

  if (state.energy < requiredEnergy) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'warning',
        message: `Need ${requiredEnergy}% energy to finish "${target.title}" right now. Take a break or work steadily.`,
      },
    };
  }

  if (!isTaskCompletable(target, state.virtualMinutes, TOTAL_DAY_MINUTES)) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'error',
        message: `Not enough virtual time left before deadline (${remainingWork}m needed).`,
      },
    };
  }

  // Advance clock by remainingWork and finalize
  let nextState = {
    ...state,
    energy: clamp(state.energy - requiredEnergy, 0, 100),
    activeTaskId: taskId,
  };
  nextState = tickGame({ ...nextState, isPaused: false }, remainingWork);
  nextState = finalizeTaskCompletion(nextState, taskId);

  const allResolved = nextState.tasks.every(
    (t) => t.status === TASK_STATUS.COMPLETED || t.status === TASK_STATUS.MISSED
  );
  if (allResolved) {
    nextState.phase = 'ended';
    nextState.isPaused = true;
  }

  return nextState;
}

/**
 * Postpones a task, moving it down the queue and applying meaningful consequences for important tasks.
 */
export function postponeTask(state, taskId) {
  if (state.phase !== 'playing') return state;
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target || target.status === TASK_STATUS.COMPLETED || target.status === TASK_STATUS.MISSED) {
    return state;
  }

  const impact = calculatePostponeImpact(target);
  const updated = state.tasks
    .map((t) =>
      t.id === taskId
        ? {
            ...t,
            status: TASK_STATUS.PENDING,
            postponedCount: t.postponedCount + 1,
          }
        : t
    );

  // Move postponed task to the end of active tasks
  const withoutTarget = updated.filter((t) => t.id !== taskId);
  const postponedItem = updated.find((t) => t.id === taskId);
  const reordered = [...withoutTarget, postponedItem];

  return {
    ...state,
    tasks: reordered,
    activeTaskId: state.activeTaskId === taskId ? null : state.activeTaskId,
    score: Math.max(0, state.score + impact.scoreDelta),
    focus: clamp(state.focus + impact.focusDelta, 0, 100),
    events: [
      {
        id: `evt-postpone-${taskId}-${Date.now()}`,
        type: EVENT_TYPES.DEADLINE_ALERT,
        title: `Postponed: ${target.title}`,
        description: impact.message,
        timestampMinutes: state.virtualMinutes,
        resolved: true,
      },
      ...state.events,
    ].slice(0, 30),
    lastFeedback: {
      id: Date.now(),
      type: 'warning',
      message: impact.message,
    },
  };
}

/**
 * Takes a break: restores Energy & Focus while consuming virtual time.
 */
export function takeBreak(state) {
  if (state.phase !== 'playing') return state;
  if (state.virtualMinutes + BREAK_DURATION_MINUTES > TOTAL_DAY_MINUTES) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'warning',
        message: 'Too close to Deadline Zero (8:00 PM) for a full 30m break.',
      },
    };
  }

  let nextState = {
    ...state,
    activeTaskId: null,
    energy: clamp(state.energy + BREAK_ENERGY_RESTORE, 0, 100),
    focus: clamp(state.focus + BREAK_FOCUS_RESTORE, 0, 100),
    breaksTaken: state.breaksTaken + 1,
    tasks: state.tasks.map((t) =>
      t.status === TASK_STATUS.IN_PROGRESS ? { ...t, status: TASK_STATUS.PENDING } : t
    ),
  };

  nextState = tickGame({ ...nextState, isPaused: false }, BREAK_DURATION_MINUTES);
  nextState.lastFeedback = {
    id: Date.now(),
    type: 'success',
    message: `Break complete (+${BREAK_ENERGY_RESTORE}% Energy, +${BREAK_FOCUS_RESTORE}% Focus).`,
  };

  return nextState;
}

/**
 * Reprioritizes tasks by strategy ('deadline' | 'priority' | 'duration').
 */
export function reprioritizeTasks(state, strategy = 'deadline') {
  if (state.phase !== 'playing') return state;
  const sorted = sortTasksByStrategy(state.tasks, strategy);
  const labelMap = {
    deadline: 'Earliest Deadline',
    priority: 'Highest Priority',
    duration: 'Quickest Win',
  };

  return {
    ...state,
    sortStrategy: strategy,
    tasks: sorted,
    lastFeedback: {
      id: Date.now(),
      type: 'info',
      message: `Tasks reprioritized by ${labelMap[strategy] || strategy}.`,
    },
  };
}

/**
 * Handles active distractions in the Event Panel.
 */
export function handleDistractions(state) {
  if (state.phase !== 'playing') return state;
  const activeDistractions = state.events.filter(
    (e) => e.type === EVENT_TYPES.DISTRACTION && !e.resolved
  );

  if (activeDistractions.length === 0) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'info',
        message: 'No active distractions right now. Focus channel is clear!',
      },
    };
  }

  const target = activeDistractions[0];
  const energyCost = target.resolveEnergyCost || 4;
  if (state.energy < energyCost) {
    return {
      ...state,
      lastFeedback: {
        id: Date.now(),
        type: 'warning',
        message: 'Energy too low to clear distraction. Take a break!',
      },
    };
  }

  let nextState = {
    ...state,
    energy: clamp(state.energy - energyCost, 0, 100),
    focus: clamp(state.focus + 12, 0, 100),
    score: state.score + (target.rewardPoints || 30),
    distractionsHandled: state.distractionsHandled + 1,
    events: state.events.map((e) =>
      e.id === target.id ? { ...e, resolved: true } : e
    ),
  };

  nextState = tickGame(
    { ...nextState, isPaused: false },
    target.resolveTimeCost || 5
  );

  nextState.lastFeedback = {
    id: Date.now(),
    type: 'success',
    message: `Cleared "${target.title}" (+${target.rewardPoints || 30} pts, +12 Focus).`,
  };

  return nextState;
}

export function togglePause(state) {
  if (state.phase !== 'playing') return state;
  const nextPaused = !state.isPaused;
  return {
    ...state,
    isPaused: nextPaused,
    lastFeedback: {
      id: Date.now(),
      type: 'info',
      message: nextPaused ? 'Simulation paused.' : 'Simulation resumed.',
    },
  };
}
