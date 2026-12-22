/**
 * DEADLINE ZERO — AI Coach Interface (Phase 1 Preparation)
 *
 * Phase 1 uses a transparent, deterministic rule-based evaluation system.
 * Phase 2 will connect to a secure backend proxy (e.g. VITE_AI_API_ENDPOINT)
 * powered by Gemini so that no API keys are ever exposed in frontend code.
 */

import { TASK_STATUS } from '../game/constants';

/**
 * Generates tactical time-management feedback.
 * @param {object} gameState - Current or final game state snapshot
 * @param {object} report - Computed performance report
 * @returns {Promise<{ source: string, headline: string, insights: string[], nextAction: string }>}
 */
export async function getCoachingFeedback(gameState, report) {
  const aiEnabled = import.meta.env.VITE_ENABLE_AI_COACH === 'true';
  const endpoint = import.meta.env.VITE_AI_API_ENDPOINT;

  // Phase 2 integration hook (disabled by default in Phase 1)
  if (aiEnabled && endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          virtualMinutes: gameState.virtualMinutes,
          energy: gameState.energy,
          focus: gameState.focus,
          report,
          tasks: gameState.tasks.map((t) => ({
            id: t.id,
            priority: t.priority,
            status: t.status,
            postponedCount: t.postponedCount,
          })),
        }),
      });
      if (response.ok) {
        const data = await response.json();
        return {
          source: 'Gemini AI Coach (Live)',
          ...data,
        };
      }
    } catch {
      // Fallback gracefully to rule-based coach
    }
  }

  // Phase 1: Rule-based tactical feedback
  return buildRuleBasedFeedback(gameState, report);
}

function buildRuleBasedFeedback(gameState, report) {
  const insights = [];
  const missedHigh = gameState.tasks.filter(
    (t) =>
      t.status === TASK_STATUS.MISSED &&
      (t.priority === 'Critical' || t.priority === 'High')
  );
  const postponedTotal = gameState.tasks.reduce(
    (sum, t) => sum + (t.postponedCount || 0),
    0
  );

  if (report.completionRate === 100) {
    insights.push(
      'You cleared every single responsibility before Deadline Zero without letting critical work slip.'
    );
  } else if (missedHigh.length > 0) {
    insights.push(
      `Missed ${missedHigh.length} high-priority deliverable(s). Tackle Critical/High tasks before noon to prevent cascade penalties.`
    );
  }

  if (postponedTotal >= 3) {
    insights.push(
      `You postponed tasks ${postponedTotal} times. Frequent deferrals erode Focus and compress afternoon deadlines.`
    );
  } else {
    insights.push(
      'Minimal task deferral kept your momentum steady across stage transitions.'
    );
  }

  if (report.remainingEnergy < 20) {
    insights.push(
      'You ended the day near exhaustion. Scheduling one strategic 30m break earlier preserves speed and focus.'
    );
  } else {
    insights.push(
      `Strong energy pacing (${report.remainingEnergy}% remaining) prevented burnout.`
    );
  }

  if (report.distractionsHandled > 0) {
    insights.push(
      `Handled ${report.distractionsHandled} interruption(s) proactively, protecting your Focus multiplier.`
    );
  }

  return {
    source: 'Rule-Based Tactical Coach (Phase 1 Preview — Gemini Backend in Phase 2)',
    headline: `${report.title} — Grade ${report.grade}`,
    insights,
    nextAction:
      report.completionRate < 80
        ? 'Next Run Strategy: Sort by Earliest Deadline at 8:00 AM, clear the 30m message first, then lock into the College Assignment.'
        : 'Next Run Strategy: Try Blitz speed (6s/hr) in Settings to test your prioritization reflexes under tighter pressure.',
  };
}
