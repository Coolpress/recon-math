/**
 * First-order pharmacokinetic decay calculations.
 *
 * Single-compartment model: each dose decays exponentially with the
 * compound's half-life. Multi-dose scenarios use linear superposition.
 */

export interface HalfLifeAtTimeOptions {
  /** Initial dose in mcg (or any consistent mass unit). */
  initialDoseMcg: number;
  /** Compound's half-life in hours. */
  halfLifeHours: number;
  /** Time elapsed since the dose, in hours. */
  hoursElapsed: number;
}

/**
 * Remaining mass at time `hoursElapsed` after a single dose.
 * Returns the same mass unit as `initialDoseMcg` (mcg in, mcg out).
 *
 * @example
 * halfLifeAtTime({ initialDoseMcg: 250, halfLifeHours: 4, hoursElapsed: 8 })
 * // 62.5  (25% remaining after 2 half-lives)
 */
export function halfLifeAtTime(options: HalfLifeAtTimeOptions): number {
  validateHalfLifeInputs(options);
  const decayConstant = Math.LN2 / options.halfLifeHours;
  return options.initialDoseMcg * Math.exp(-decayConstant * options.hoursElapsed);
}

export interface SteadyStateOptions {
  /** Dose amount in mcg. */
  doseMcg: number;
  /** Compound's half-life in hours. */
  halfLifeHours: number;
  /** Dosing interval in hours (e.g. 168 for weekly). */
  intervalHours: number;
}

export interface SteadyStateResult {
  /** Average concentration at steady state (same mass unit as input). */
  averageMcg: number;
  /** Peak concentration at steady state (immediately after a dose). */
  peakMcg: number;
  /** Trough concentration at steady state (immediately before next dose). */
  troughMcg: number;
  /** Accumulation factor: peak / single-dose peak. */
  accumulationFactor: number;
}

/**
 * Steady-state concentrations for repeated dosing at a fixed interval.
 *
 * @example
 * steadyState({ doseMcg: 10000, halfLifeHours: 120, intervalHours: 168 })
 * // tirzepatide 10mg weekly: ~17.7mg peak at steady state
 */
export function steadyState(options: SteadyStateOptions): SteadyStateResult {
  if (!Number.isFinite(options.doseMcg) || options.doseMcg <= 0) {
    throw new Error('doseMcg must be a positive number');
  }
  if (!Number.isFinite(options.halfLifeHours) || options.halfLifeHours <= 0) {
    throw new Error('halfLifeHours must be a positive number');
  }
  if (!Number.isFinite(options.intervalHours) || options.intervalHours <= 0) {
    throw new Error('intervalHours must be a positive number');
  }

  const decay = Math.exp(-(Math.LN2 / options.halfLifeHours) * options.intervalHours);
  const accumulationFactor = 1 / (1 - decay);
  const peakMcg = options.doseMcg * accumulationFactor;
  const troughMcg = peakMcg * decay;
  const averageMcg = (peakMcg + troughMcg) / 2;

  return {
    averageMcg: round(averageMcg, 4),
    peakMcg: round(peakMcg, 4),
    troughMcg: round(troughMcg, 4),
    accumulationFactor: round(accumulationFactor, 4),
  };
}

export interface MultiDoseOptions {
  /** Sequence of doses, each with timestamp (hours) and amount. */
  doses: { hoursFromStart: number; doseMcg: number }[];
  halfLifeHours: number;
  /** Time at which to evaluate (hours from start). */
  evaluateAtHours: number;
}

/**
 * Total remaining mass at `evaluateAtHours` from a series of past doses.
 * Future-dated doses (timestamp > evaluateAtHours) are ignored.
 *
 * @example
 * multiDoseRemaining({
 *   doses: [{ hoursFromStart: 0, doseMcg: 250 }, { hoursFromStart: 4, doseMcg: 250 }],
 *   halfLifeHours: 4,
 *   evaluateAtHours: 8,
 * })
 * // contribution from dose 1 (8h elapsed) + dose 2 (4h elapsed)
 */
export function multiDoseRemaining(options: MultiDoseOptions): number {
  if (!Number.isFinite(options.halfLifeHours) || options.halfLifeHours <= 0) {
    throw new Error('halfLifeHours must be a positive number');
  }
  if (!Number.isFinite(options.evaluateAtHours) || options.evaluateAtHours < 0) {
    throw new Error('evaluateAtHours must be a non-negative number');
  }

  const decayConstant = Math.LN2 / options.halfLifeHours;
  let total = 0;
  for (const dose of options.doses) {
    if (dose.hoursFromStart > options.evaluateAtHours) continue;
    const elapsed = options.evaluateAtHours - dose.hoursFromStart;
    total += dose.doseMcg * Math.exp(-decayConstant * elapsed);
  }
  return total;
}

function validateHalfLifeInputs(o: HalfLifeAtTimeOptions): void {
  if (!Number.isFinite(o.initialDoseMcg) || o.initialDoseMcg < 0) {
    throw new Error('initialDoseMcg must be a non-negative number');
  }
  if (!Number.isFinite(o.halfLifeHours) || o.halfLifeHours <= 0) {
    throw new Error('halfLifeHours must be a positive number');
  }
  if (!Number.isFinite(o.hoursElapsed) || o.hoursElapsed < 0) {
    throw new Error('hoursElapsed must be a non-negative number');
  }
}

function round(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}
