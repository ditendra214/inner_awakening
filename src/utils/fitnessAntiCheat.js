/**
 * Fitness Activity Validation, Anti-Cheat Heuristics & Step Conversion
 * Implements PDF Sections 5 & 6:
 * - Step-to-XP/FitCoin conversion with performance-contingent goal bonus
 * - Heuristic fraud checks (spike detection, impossible cadence, burst repeats)
 */

const MAX_SINGLE_STEP_LOG = 25000;
const MAX_CADENCE_SPM = 220; // Olympic sprint cadence upper bound

export function validateStepEntry({ steps, durationMinutes = null, recentLogs = [] }) {
  const numericSteps = Math.floor(Number(steps));

  if (!Number.isFinite(numericSteps) || numericSteps <= 0) {
    return {
      valid: false,
      reason: 'Step count must be a positive number.',
      code: 'INVALID_INPUT'
    };
  }

  if (numericSteps > MAX_SINGLE_STEP_LOG) {
    return {
      valid: false,
      reason: `[ANTI-CHEAT] Spike flagged (${numericSteps.toLocaleString()} steps in one entry exceeds ${MAX_SINGLE_STEP_LOG.toLocaleString()} max).`,
      code: 'SPIKE_DETECTED'
    };
  }

  if (durationMinutes !== null && durationMinutes > 0) {
    const cadence = numericSteps / durationMinutes;
    if (cadence > MAX_CADENCE_SPM) {
      return {
        valid: false,
        reason: `[ANTI-CHEAT] Unrealistic pace (${Math.round(cadence)} steps/min exceeds physical threshold).`,
        code: 'CADENCE_EXCEEDED'
      };
    }
  }

  // Detect identical repeated automated bursts within 15 seconds
  const now = Date.now();
  const identicalBurst = recentLogs.filter(
    (entry) => entry.steps === numericSteps && now - entry.timestamp < 15000
  );
  if (identicalBurst.length >= 3) {
    return {
      valid: false,
      reason: '[ANTI-CHEAT] Repeated identical automated step pattern detected. Wait before logging again.',
      code: 'REPEATED_PATTERN'
    };
  }

  return { valid: true, steps: numericSteps };
}

export function calculateStepRewards(steps, { currentSteps = 0, stepGoal = 8000, stepXpBonusPct = 0 } = {}) {
  const baseXp = Math.round((steps / 1000) * 100); // 1000 steps -> 100 XP
  const xpWithResearch = Math.round(baseXp * (1 + stepXpBonusPct / 100));
  const coins = Math.max(5, Math.round((steps / 1000) * 25)); // 1000 steps -> 25 FitCoins
  const passXp = Math.round((steps / 1000) * 40);

  // Performance-contingent bonus if crossing personal daily goal
  const crossedGoal = currentSteps < stepGoal && currentSteps + steps >= stepGoal;
  const bonusCoins = crossedGoal ? 100 : 0;
  const bonusXp = crossedGoal ? 150 : 0;

  return {
    xp: xpWithResearch + bonusXp,
    coins: coins + bonusCoins,
    passXp,
    crossedGoal
  };
}
