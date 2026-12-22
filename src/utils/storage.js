const GAME_STATE_KEY = 'deadline_zero_state_v1';
const SETTINGS_KEY = 'deadline_zero_settings_v1';

export const DEFAULT_SETTINGS = {
  // 1 virtual hour = 10 real seconds by default (6 virtual minutes per real second)
  secondsPerVirtualHour: 10,
  soundEnabled: true,
  autoPauseOnEvent: false,
  reducedMotion: false,
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      secondsPerVirtualHour:
        typeof parsed.secondsPerVirtualHour === 'number' &&
        parsed.secondsPerVirtualHour >= 5 &&
        parsed.secondsPerVirtualHour <= 30
          ? parsed.secondsPerVirtualHour
          : DEFAULT_SETTINGS.secondsPerVirtualHour,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadGameState() {
  try {
    const raw = localStorage.getItem(GAME_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.virtualMinutes !== 'number' ||
      !Array.isArray(parsed.tasks) ||
      typeof parsed.energy !== 'number'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveGameState(state) {
  try {
    localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function clearGameState() {
  try {
    localStorage.removeItem(GAME_STATE_KEY);
  } catch {
    // Ignore storage errors safely
  }
}
