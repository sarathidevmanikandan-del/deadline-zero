import { PRIORITY_LEVELS, TASK_STATUS } from './constants';

/**
 * Calculates points awarded when a task is completed.
 */
export function calculateTaskCompletionScore(task, virtualMinutes, focus) {
  const timeRemainingBeforeDeadline = Math.max(0, task.deadlineMinutes - virtualMinutes);
  const earlyRatio = Math.min(1, timeRemainingBeforeDeadline / Math.max(1, task.durationMinutes));
  const earlyBonus = Math.round(earlyRatio * 60);
  const focusMultiplier = focus >= 80 ? 1.15 : focus >= 50 ? 1.0 : 0.85;
  const postponePenalty = task.postponedCount * 15;

  const total = Math.max(
    40,
    Math.round((task.basePoints + earlyBonus) * focusMultiplier) - postponePenalty
  );

  return {
    total,
    base: task.basePoints,
    earlyBonus,
    focusMultiplier,
    postponePenalty,
  };
}

/**
 * Calculates penalty when postponing an important task.
 */
export function calculatePostponeImpact(task) {
  if (task.priority === PRIORITY_LEVELS.CRITICAL) {
    return { scoreDelta: -35, focusDelta: -8, message: 'Critical task postponed: -35 pts, -8 Focus' };
  }
  if (task.priority === PRIORITY_LEVELS.HIGH) {
    return { scoreDelta: -20, focusDelta: -5, message: 'High-priority task postponed: -20 pts, -5 Focus' };
  }
  return { scoreDelta: -5, focusDelta: -2, message: 'Task postponed: -5 pts, -2 Focus' };
}

/**
 * Computes final performance summary & rank for the Results Screen.
 */
export function computePerformanceReport(state) {
  const completedTasks = state.tasks.filter((t) => t.status === TASK_STATUS.COMPLETED);
  const missedTasks = state.tasks.filter((t) => t.status === TASK_STATUS.MISSED);
  const unfinishedTasks = state.tasks.filter(
    (t) => t.status === TASK_STATUS.PENDING || t.status === TASK_STATUS.IN_PROGRESS
  );

  const totalTasks = state.tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Energy & Focus end bonus
  const endEnergyBonus = Math.round(state.energy * 1.2);
  const finalScore = Math.max(0, state.score + endEnergyBonus);

  let grade = 'C';
  let title = 'Tactical Survivor';
  let summary = 'You made it through the day, though key priorities slipped.';

  if (completionRate === 100 && missedTasks.length === 0 && state.energy >= 25) {
    grade = 'S';
    title = 'Chronos Architect';
    summary = 'Flawless execution. Every deadline conquered with energy to spare.';
  } else if (completionRate >= 80 && missedTasks.length <= 1) {
    grade = 'A';
    title = 'Deadline Commander';
    summary = 'Strong prioritization under pressure with minimal deadline slippage.';
  } else if (completionRate >= 60) {
    grade = 'B';
    title = 'Focused Operator';
    summary = 'Solid progress on core deliverables, but interruptions cost valuable time.';
  } else if (completionRate >= 40) {
    grade = 'C';
    title = 'Crunch-Time Survivor';
    summary = 'Too many reactive switches and missed windows reduced your output.';
  } else {
    grade = 'D';
    title = 'Overwhelmed by Zero Hour';
    summary = 'Deadlines stacked up faster than they were cleared. Re-evaluate early priorities.';
  }

  return {
    finalScore,
    rawScore: state.score,
    endEnergyBonus,
    completedCount: completedTasks.length,
    missedCount: missedTasks.length + unfinishedTasks.length,
    strictlyMissedCount: missedTasks.length,
    unfinishedCount: unfinishedTasks.length,
    totalTasks,
    completionRate,
    remainingEnergy: Math.round(state.energy),
    remainingFocus: Math.round(state.focus),
    distractionsHandled: state.distractionsHandled,
    breaksTaken: state.breaksTaken,
    grade,
    title,
    summary,
  };
}
