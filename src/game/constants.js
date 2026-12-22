export const START_HOUR_24 = 8; // 8:00 AM
export const END_HOUR_24 = 20; // 8:00 PM
export const TOTAL_DAY_MINUTES = (END_HOUR_24 - START_HOUR_24) * 60; // 720 virtual minutes

export const TICK_INTERVAL_MS = 250; // 4 ticks per real second for smooth HUD & progress

export const PRIORITY_LEVELS = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low',
};

export const PRIORITY_WEIGHT = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  MISSED: 'missed',
};

export const GAME_STAGES = [
  {
    level: 1,
    code: 'LEVEL 1',
    name: 'MORNING CHAOS',
    subtitle: 'Inbox flooded. Priorities unclear. Lock in early.',
    startMinute: 0, // 8:00 AM
    endMinute: 180, // 11:00 AM
    accent: 'cyan',
  },
  {
    level: 2,
    code: 'LEVEL 2',
    name: 'ASSIGNMENT CRISIS',
    subtitle: 'Academic & coordination deadlines are closing in.',
    startMinute: 180, // 11:00 AM
    endMinute: 360, // 2:00 PM
    accent: 'blue',
  },
  {
    level: 3,
    code: 'LEVEL 3',
    name: 'INTERNSHIP PRESSURE',
    subtitle: 'Production pressure rises. Distractions intensify.',
    startMinute: 360, // 2:00 PM
    endMinute: 540, // 5:00 PM
    accent: 'purple',
  },
  {
    level: 4,
    code: 'LEVEL 4',
    name: 'DEADLINE ZERO',
    subtitle: 'Final countdown to 8:00 PM. Every minute counts.',
    startMinute: 540, // 5:00 PM
    endMinute: 720, // 8:00 PM
    accent: 'rose',
  },
];

export const BREAK_DURATION_MINUTES = 30;
export const BREAK_ENERGY_RESTORE = 25;
export const BREAK_FOCUS_RESTORE = 10;

export const FOCUS_BURST_WORK_MINUTES = 20; // progress added when clicking "Work on Task"
export const FOCUS_BURST_TIME_COST = 12; // virtual minutes consumed
export const FOCUS_BURST_ENERGY_COST = 8;
