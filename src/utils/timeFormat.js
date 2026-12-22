import { START_HOUR_24, TOTAL_DAY_MINUTES } from '../game/constants';

/**
 * Converts virtual minutes since 8:00 AM into formatted clock time (e.g. "08:00 AM").
 */
export function formatVirtualClock(virtualMinutes) {
  const clamped = Math.max(0, Math.min(TOTAL_DAY_MINUTES, Math.floor(virtualMinutes)));
  const totalMinutesFromMidnight = START_HOUR_24 * 60 + clamped;
  const hours24 = Math.floor(totalMinutesFromMidnight / 60);
  const mins = totalMinutesFromMidnight % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

/**
 * Formats remaining virtual minutes as "Xh Ym" or "Ym".
 */
export function formatRemainingTime(remainingMinutes) {
  const safe = Math.max(0, Math.ceil(remainingMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h 00m`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

/**
 * Formats a duration in minutes (e.g. 90 -> "1h 30m").
 */
export function formatDuration(minutes) {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
