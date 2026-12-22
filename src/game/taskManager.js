import { PRIORITY_LEVELS, PRIORITY_WEIGHT, TASK_STATUS } from './constants';

/**
 * Creates the 5 original Day-1 mission tasks.
 * Deadlines are in virtualMinutes since 8:00 AM (0 = 8:00 AM, 720 = 8:00 PM).
 */
export function createInitialTasks() {
  return [
    {
      id: 'task-important-message',
      title: 'Respond to Important Message',
      description:
        'Reply to your team lead and lab partner about today’s deliverables before the morning sync window closes.',
      category: 'Communication',
      priority: PRIORITY_LEVELS.MEDIUM,
      durationMinutes: 30,
      progressMinutes: 0,
      deadlineMinutes: 210, // 11:30 AM
      status: TASK_STATUS.PENDING,
      postponedCount: 0,
      basePoints: 140,
      penaltyPoints: 100,
      consequence: '-100 pts & -10 Focus due to missed coordination window.',
      focusImpactOnMiss: 10,
      energyImpactOnMiss: 0,
      isBonusEventTask: false,
    },
    {
      id: 'task-college-assignment',
      title: 'Complete College Assignment',
      description:
        'Finish the Systems Architecture problem set, verify edge cases, and upload the PDF before the portal locks.',
      category: 'Academic',
      priority: PRIORITY_LEVELS.HIGH,
      durationMinutes: 90,
      progressMinutes: 0,
      deadlineMinutes: 300, // 1:00 PM
      status: TASK_STATUS.PENDING,
      postponedCount: 0,
      basePoints: 260,
      penaltyPoints: 180,
      consequence: '-180 pts & -15 Focus from late academic submission penalty.',
      focusImpactOnMiss: 15,
      energyImpactOnMiss: 0,
      isBonusEventTask: false,
    },
    {
      id: 'task-internship-bug',
      title: 'Fix Urgent Internship Task',
      description:
        'Diagnose and patch the auth token race condition blocking staging QA for your engineering internship.',
      category: 'Internship',
      priority: PRIORITY_LEVELS.CRITICAL,
      durationMinutes: 105,
      progressMinutes: 0,
      deadlineMinutes: 420, // 3:00 PM
      status: TASK_STATUS.PENDING,
      postponedCount: 0,
      basePoints: 340,
      penaltyPoints: 260,
      consequence: '-260 pts & -25 Focus; QA blocker escalates to engineering lead.',
      focusImpactOnMiss: 25,
      energyImpactOnMiss: 5,
      isBonusEventTask: false,
    },
    {
      id: 'task-project-presentation',
      title: 'Prepare Project Presentation',
      description:
        'Structure the demo flow, refine architecture slides, and rehearse key metrics for the evening review.',
      category: 'Project',
      priority: PRIORITY_LEVELS.HIGH,
      durationMinutes: 120,
      progressMinutes: 0,
      deadlineMinutes: 540, // 5:00 PM
      status: TASK_STATUS.PENDING,
      postponedCount: 0,
      basePoints: 300,
      penaltyPoints: 220,
      consequence: '-220 pts & -20 Focus; team enters review unprepared.',
      focusImpactOnMiss: 20,
      energyImpactOnMiss: 0,
      isBonusEventTask: false,
    },
    {
      id: 'task-personal-resp',
      title: 'Complete Personal Responsibility',
      description:
        'Handle essential errands, renew transit pass, and prep tomorrow’s schedule so life admin doesn’t pile up.',
      category: 'Personal',
      priority: PRIORITY_LEVELS.MEDIUM,
      durationMinutes: 60,
      progressMinutes: 0,
      deadlineMinutes: 630, // 6:30 PM
      status: TASK_STATUS.PENDING,
      postponedCount: 0,
      basePoints: 180,
      penaltyPoints: 120,
      consequence: '-120 pts & -15 Energy from evening stress spillover.',
      focusImpactOnMiss: 5,
      energyImpactOnMiss: 15,
      isBonusEventTask: false,
    },
  ];
}

/**
 * Checks whether a task can still be completed before its deadline or day end.
 */
export function isTaskCompletable(task, currentVirtualMinutes, totalDayMinutes) {
  if (
    task.status === TASK_STATUS.COMPLETED ||
    task.status === TASK_STATUS.MISSED
  ) {
    return false;
  }
  const remainingWork = Math.max(0, task.durationMinutes - task.progressMinutes);
  const timeLeftBeforeDeadline = task.deadlineMinutes - currentVirtualMinutes;
  const timeLeftInDay = totalDayMinutes - currentVirtualMinutes;
  return remainingWork <= timeLeftBeforeDeadline && remainingWork <= timeLeftInDay;
}

/**
 * Marks any active/pending tasks whose deadline has passed as MISSED.
 * Returns { updatedTasks, newlyMissedTasks }.
 */
export function evaluateDeadlines(tasks, currentVirtualMinutes) {
  const newlyMissedTasks = [];
  const updatedTasks = tasks.map((task) => {
    if (
      (task.status === TASK_STATUS.PENDING ||
        task.status === TASK_STATUS.IN_PROGRESS) &&
      currentVirtualMinutes > task.deadlineMinutes
    ) {
      const missed = { ...task, status: TASK_STATUS.MISSED };
      newlyMissedTasks.push(missed);
      return missed;
    }
    return task;
  });

  return { updatedTasks, newlyMissedTasks };
}

/**
 * Sorts tasks according to strategy mode: 'deadline', 'priority', or 'duration'.
 * Completed and missed tasks stay at the bottom.
 */
export function sortTasksByStrategy(tasks, strategy = 'deadline') {
  const activeStatuses = new Set([TASK_STATUS.PENDING, TASK_STATUS.IN_PROGRESS]);
  const copy = [...tasks];

  copy.sort((a, b) => {
    const aActive = activeStatuses.has(a.status);
    const bActive = activeStatuses.has(b.status);
    if (aActive !== bActive) return aActive ? -1 : 1;

    if (a.status === TASK_STATUS.IN_PROGRESS && b.status !== TASK_STATUS.IN_PROGRESS) {
      return -1;
    }
    if (b.status === TASK_STATUS.IN_PROGRESS && a.status !== TASK_STATUS.IN_PROGRESS) {
      return 1;
    }

    if (strategy === 'priority') {
      const diff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
      if (diff !== 0) return diff;
      return a.deadlineMinutes - b.deadlineMinutes;
    }

    if (strategy === 'duration') {
      const aRem = a.durationMinutes - a.progressMinutes;
      const bRem = b.durationMinutes - b.progressMinutes;
      if (aRem !== bRem) return aRem - bRem;
      return a.deadlineMinutes - b.deadlineMinutes;
    }

    // Default: 'deadline'
    if (a.deadlineMinutes !== b.deadlineMinutes) {
      return a.deadlineMinutes - b.deadlineMinutes;
    }
    return (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
  });

  return copy;
}
