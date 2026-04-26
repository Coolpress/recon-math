/**
 * Reconstitution math for peptide vials.
 *
 * Core formula:
 *   Concentration (mcg/mL) = Vial strength (mcg) / Bac water (mL)
 *   Volume to draw (mL)    = Target dose (mcg) / Concentration (mcg/mL)
 *   Units (U100 syringe)   = Volume (mL) * 100
 */

export type SyringeType = 'U100' | 'U40' | '1mL';

export interface ReconstitutionOptions {
  /** Vial label in mg (e.g. 5 for a 5 mg vial). */
  vialStrengthMg: number;
  /** Bacteriostatic water added in mL. */
  bacWaterMl: number;
  /** Target dose in mcg. */
  targetDoseMcg: number;
  /** Syringe type for unit calculation. '1mL' returns mL only. */
  syringeType: SyringeType;
}

export interface ReconstitutionResult {
  /** Resulting concentration in mcg/mL. */
  concentrationMcgPerMl: number;
  /** Volume to draw in mL. */
  volumeMl: number;
  /** Volume rendered as syringe units (U100/U40); null for 1mL syringes. */
  syringeUnits: number | null;
  /** Always populated regardless of syringe type. */
  volumeMlDisplay: number;
  /** Total doses available in the vial at this dose amount. */
  dosesPerVial: number;
  /** Echoed for convenience. */
  syringeType: SyringeType;
}

const UNITS_PER_ML: Record<SyringeType, number | null> = {
  U100: 100,
  U40: 40,
  '1mL': null,
};

/**
 * Calculate all reconstitution values from vial strength + bac water + dose.
 *
 * @example
 * reconstitute({ vialStrengthMg: 5, bacWaterMl: 2, targetDoseMcg: 250, syringeType: 'U100' })
 * // { concentrationMcgPerMl: 2500, volumeMl: 0.1, syringeUnits: 10, dosesPerVial: 20, ... }
 */
export function reconstitute(options: ReconstitutionOptions): ReconstitutionResult {
  validateInputs(options);

  const { vialStrengthMg, bacWaterMl, targetDoseMcg, syringeType } = options;

  const concentrationMcgPerMl = (vialStrengthMg * 1000) / bacWaterMl;
  const volumeMl = targetDoseMcg / concentrationMcgPerMl;
  const unitsPerMl = UNITS_PER_ML[syringeType];

  return {
    concentrationMcgPerMl: round(concentrationMcgPerMl, 2),
    volumeMl: round(volumeMl, 4),
    volumeMlDisplay: round(volumeMl, 4),
    syringeUnits: unitsPerMl === null ? null : round(volumeMl * unitsPerMl, 1),
    dosesPerVial: Math.floor((vialStrengthMg * 1000) / targetDoseMcg),
    syringeType,
  };
}

export interface FromConcentrationOptions {
  /** Pre-mixed vial concentration in mg/mL (e.g. 5 for a 5 mg/mL vial). */
  concentrationMgPerMl: number;
  /** Target dose in mg. */
  targetDoseMg: number;
  /** Syringe type for unit calculation. */
  syringeType: SyringeType;
}

export interface FromConcentrationResult {
  volumeMl: number;
  syringeUnits: number | null;
  syringeType: SyringeType;
}

/**
 * Calculate draw volume from a pre-mixed vial where concentration is labeled directly.
 * Used for GLP-1 pen cartridges and pre-mixed compounded preparations.
 *
 * @example
 * fromConcentration({ concentrationMgPerMl: 5, targetDoseMg: 2.5, syringeType: 'U100' })
 * // { volumeMl: 0.5, syringeUnits: 50, syringeType: 'U100' }
 */
export function fromConcentration(options: FromConcentrationOptions): FromConcentrationResult {
  if (!Number.isFinite(options.concentrationMgPerMl) || options.concentrationMgPerMl <= 0) {
    throw new Error('concentrationMgPerMl must be a positive number');
  }
  if (!Number.isFinite(options.targetDoseMg) || options.targetDoseMg <= 0) {
    throw new Error('targetDoseMg must be a positive number');
  }

  const volumeMl = options.targetDoseMg / options.concentrationMgPerMl;
  const unitsPerMl = UNITS_PER_ML[options.syringeType];

  return {
    volumeMl: round(volumeMl, 4),
    syringeUnits: unitsPerMl === null ? null : round(volumeMl * unitsPerMl, 1),
    syringeType: options.syringeType,
  };
}

export interface DosesPerVialOptions {
  vialStrengthMg: number;
  targetDoseMcg: number;
}

/**
 * How many doses fit in a vial at a given dose amount.
 *
 * @example
 * dosesPerVial({ vialStrengthMg: 5, targetDoseMcg: 250 })
 * // 20
 */
export function dosesPerVial(options: DosesPerVialOptions): number {
  if (!Number.isFinite(options.vialStrengthMg) || options.vialStrengthMg <= 0) {
    throw new Error('vialStrengthMg must be a positive number');
  }
  if (!Number.isFinite(options.targetDoseMcg) || options.targetDoseMcg <= 0) {
    throw new Error('targetDoseMcg must be a positive number');
  }
  return Math.floor((options.vialStrengthMg * 1000) / options.targetDoseMcg);
}

export interface SyringeUnitsOptions {
  volumeMl: number;
  syringeType: SyringeType;
}

/**
 * Convert a volume in mL to syringe units for a given syringe type.
 * Returns null for tuberculin (1mL) syringes which are graduated in mL directly.
 *
 * @example
 * syringeUnits({ volumeMl: 0.1, syringeType: 'U100' })
 * // 10
 */
export function syringeUnits(options: SyringeUnitsOptions): number | null {
  if (!Number.isFinite(options.volumeMl) || options.volumeMl < 0) {
    throw new Error('volumeMl must be a non-negative finite number');
  }
  const unitsPerMl = UNITS_PER_ML[options.syringeType];
  if (unitsPerMl === null) return null;
  return round(options.volumeMl * unitsPerMl, 1);
}

function validateInputs(o: ReconstitutionOptions): void {
  if (!Number.isFinite(o.vialStrengthMg) || o.vialStrengthMg <= 0) {
    throw new Error('vialStrengthMg must be a positive number');
  }
  if (!Number.isFinite(o.bacWaterMl) || o.bacWaterMl <= 0) {
    throw new Error('bacWaterMl must be a positive number');
  }
  if (!Number.isFinite(o.targetDoseMcg) || o.targetDoseMcg <= 0) {
    throw new Error('targetDoseMcg must be a positive number');
  }
}

function round(n: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}
