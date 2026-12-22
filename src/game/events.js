import { PRIORITY_LEVELS, TASK_STATUS } from './constants';

export const EVENT_TYPES = {
  DISTRACTION: 'distraction',
  UNEXPECTED_TASK: 'unexpected_task',
  DEADLINE_ALERT: 'deadline_alert',
  SYSTEM_BOOST: 'system_boost',
};

const DISTRACTION_POOL = [
  {
    key: 'social-ping',
    title: 'Viral Group Chat Flood',
    description: 'Notifications are blowing up your phone. Ignoring it drains focus until silenced.',
    focusDrainPerHour: 18,
    resolveEnergyCost: 4,
    resolveTimeCost: 6,
    rewardPoints: 35,
  },
  {
    key: 'noisy-env',
    title: 'Ambient Noise Spike',
    description: 'Construction and hallway chatter break your flow state.',
    focusDrainPerHour: 15,
    resolveEnergyCost: 3,
    resolveTimeCost: 5,
    rewardPoints: 30,
  },
  {
    key: 'context-switch',
    title: 'Doomscroll Temptation',
    description: 'A quick feed check threatens to derail your current sprint.',
    focusDrainPerHour: 22,
    resolveEnergyCost: 5,
    resolveTimeCost: 5,
    rewardPoints: 45,
  },
  {
    key: 'inbox-spam',
    title: 'Non-Urgent Inbox Ping',
    description: 'Multiple low-value threads are competing for your attention.',
    focusDrainPerHour: 14,
    resolveEnergyCost: 2,
    resolveTimeCost: 4,
    rewardPoints: 25,
  },
];

const UNEXPECTED_TASK_POOL = [
  {
    id: 'task-bonus-backup',
    title: 'Emergency Repo & Cloud Backup',
    description:
      'Unexpectedly requested: verify git push and backup project assets before the evening freeze.',
    category: 'Internship',
    priority: PRIORITY_LEVELS.HIGH,
    durationMinutes: 45,
    deadlineOffsetMinutes: 165,
    basePoints: 190,
    penaltyPoints: 130,
    consequence: '-130 pts & -12 Focus if unbacked work is lost.',
    focusImpactOnMiss: 12,
    energyImpactOnMiss: 0,
  },
  {
    id: 'task-bonus-mentor',
    title: 'Quick Mentor Check-In Prep',
    description:
      'Your mentor requested a 3-bullet status brief before the afternoon checkpoint.',
    category: 'Communication',
    priority: PRIORITY_LEVELS.MEDIUM,
    durationMinutes: 30,
    deadlineOffsetMinutes: 135,
    basePoints: 150,
    penaltyPoints: 90,
    consequence: '-90 pts & -8 Focus for missing mentor sync.',
    focusImpactOnMiss: 8,
    energyImpactOnMiss: 0,
  },
];

/**
 * Generates a stage-appropriate random event if conditions are met.
 */
export function maybeTriggerRandomEvent(state, prevMinutes, nextMinutes) {
  // Check scheduled event thresholds (deterministic windows + variety)
  const triggeredIds = new Set(state.triggeredEventKeys || []);

  // Trigger 1: First distraction around 9:30 AM (90m)
  if (prevMinutes < 90 && nextMinutes >= 90 && !triggeredIds.has('window-90')) {
    return createDistractionEvent(state, 'window-90', 0);
  }

  // Trigger 2: Unexpected task around 11:45 AM (225m)
  if (prevMinutes < 225 && nextMinutes >= 225 && !triggeredIds.has('window-225')) {
    return createUnexpectedTaskEvent(state, 'window-225', 1);
  }

  // Trigger 3: Second distraction around 1:30 PM (330m)
  if (prevMinutes < 330 && nextMinutes >= 330 && !triggeredIds.has('window-330')) {
    return createDistractionEvent(state, 'window-330', 2);
  }

  // Trigger 4: Unexpected internship backup task around 3:15 PM (435m)
  if (prevMinutes < 435 && nextMinutes >= 435 && !triggeredIds.has('window-435')) {
    return createUnexpectedTaskEvent(state, 'window-435', 0);
  }

  // Trigger 5: Late-day distraction around 5:30 PM (570m)
  if (prevMinutes < 570 && nextMinutes >= 570 && !triggeredIds.has('window-570')) {
    return createDistractionEvent(state, 'window-570', 1);
  }

  return null;
}

function createDistractionEvent(state, windowKey, poolIndex) {
  const template = DISTRACTION_POOL[poolIndex % DISTRACTION_POOL.length];
  return {
    windowKey,
    event: {
      id: `evt-${windowKey}-${Date.now()}`,
      type: EVENT_TYPES.DISTRACTION,
      title: template.title,
      description: template.description,
      timestampMinutes: state.virtualMinutes,
      resolved: false,
      focusDrainPerHour: template.focusDrainPerHour,
      resolveEnergyCost: template.resolveEnergyCost,
      resolveTimeCost: template.resolveTimeCost,
      rewardPoints: template.rewardPoints,
    },
  };
}

function createUnexpectedTaskEvent(state, windowKey, poolIndex) {
  const template = UNEXPECTED_TASK_POOL[poolIndex % UNEXPECTED_TASK_POOL.length];
  const deadlineMinutes = Math.min(705, state.virtualMinutes + template.deadlineOffsetMinutes);

  const newTask = {
    id: `${template.id}-${windowKey}`,
    title: template.title,
    description: template.description,
    category: template.category,
    priority: template.priority,
    durationMinutes: template.durationMinutes,
    progressMinutes: 0,
    deadlineMinutes,
    status: TASK_STATUS.PENDING,
    postponedCount: 0,
    basePoints: template.basePoints,
    penaltyPoints: template.penaltyPoints,
    consequence: template.consequence,
    focusImpactOnMiss: template.focusImpactOnMiss,
    energyImpactOnMiss: template.energyImpactOnMiss,
    isBonusEventTask: true,
  };

  return {
    windowKey,
    newTask,
    event: {
      id: `evt-${windowKey}-${Date.now()}`,
      type: EVENT_TYPES.UNEXPECTED_TASK,
      title: `New Responsibility: ${template.title}`,
      description: template.description,
      timestampMinutes: state.virtualMinutes,
      resolved: true,
      relatedTaskId: newTask.id,
    },
  };
}

/**
 * Generates deadline alert events for tasks within 45 virtual minutes of their deadline.
 */
export function checkDeadlineAlerts(tasks, virtualMinutes, alertedTaskIds) {
  const alerted = new Set(alertedTaskIds || []);
  const newAlerts = [];
  const newAlertedIds = [];

  for (const task of tasks) {
    if (
      (task.status === TASK_STATUS.PENDING || task.status === TASK_STATUS.IN_PROGRESS) &&
      !alerted.has(task.id)
    ) {
      const timeLeft = task.deadlineMinutes - virtualMinutes;
      if (timeLeft > 0 && timeLeft <= 45) {
        newAlertedIds.push(task.id);
        newAlerts.push({
          id: `alert-${task.id}-${Math.floor(virtualMinutes)}`,
          type: EVENT_TYPES.DEADLINE_ALERT,
          title: `Deadline Alert: ${task.title}`,
          description: `Only ${Math.ceil(timeLeft)}m virtual time remaining before deadline!`,
          timestampMinutes: virtualMinutes,
          resolved: true,
          relatedTaskId: task.id,
        });
      }
    }
  }

  return { newAlerts, newAlertedIds };
}
