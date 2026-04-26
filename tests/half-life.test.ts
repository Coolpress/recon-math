import { describe, it, expect } from 'vitest';
import {
  halfLifeAtTime,
  steadyState,
  multiDoseRemaining,
} from '../src/half-life.js';

describe('halfLifeAtTime', () => {
  it('returns 100% at time 0', () => {
    expect(halfLifeAtTime({ initialDoseMcg: 250, halfLifeHours: 4, hoursElapsed: 0 })).toBe(250);
  });

  it('returns 50% at one half-life', () => {
    expect(halfLifeAtTime({ initialDoseMcg: 250, halfLifeHours: 4, hoursElapsed: 4 })).toBeCloseTo(125, 5);
  });

  it('returns 25% at two half-lives', () => {
    expect(halfLifeAtTime({ initialDoseMcg: 250, halfLifeHours: 4, hoursElapsed: 8 })).toBeCloseTo(62.5, 5);
  });

  it('returns ~3% at five half-lives', () => {
    const result = halfLifeAtTime({ initialDoseMcg: 100, halfLifeHours: 4, hoursElapsed: 20 });
    expect(result).toBeCloseTo(3.125, 3);
  });

  it('throws on invalid half-life', () => {
    expect(() =>
      halfLifeAtTime({ initialDoseMcg: 100, halfLifeHours: 0, hoursElapsed: 4 }),
    ).toThrow();
  });
});

describe('steadyState', () => {
  it('tirzepatide 10mg weekly produces ~17.7mg peak at steady state', () => {
    const r = steadyState({ doseMcg: 10000, halfLifeHours: 120, intervalHours: 168 });
    expect(r.peakMcg).toBeGreaterThan(15000);
    expect(r.peakMcg).toBeLessThan(20000);
    expect(r.accumulationFactor).toBeGreaterThan(1.5);
    expect(r.accumulationFactor).toBeLessThan(2.0);
  });

  it('BPC-157 4hr half-life with 24hr interval has minimal accumulation', () => {
    const r = steadyState({ doseMcg: 250, halfLifeHours: 4, intervalHours: 24 });
    expect(r.accumulationFactor).toBeCloseTo(1, 1);
  });

  it('peak > average > trough', () => {
    const r = steadyState({ doseMcg: 1000, halfLifeHours: 24, intervalHours: 24 });
    expect(r.peakMcg).toBeGreaterThan(r.averageMcg);
    expect(r.averageMcg).toBeGreaterThan(r.troughMcg);
  });

  it('throws on invalid inputs', () => {
    expect(() => steadyState({ doseMcg: 0, halfLifeHours: 4, intervalHours: 24 })).toThrow();
    expect(() => steadyState({ doseMcg: 100, halfLifeHours: -1, intervalHours: 24 })).toThrow();
  });
});

describe('multiDoseRemaining', () => {
  it('two doses 4 hours apart, 4hr half-life, evaluated at 8hr', () => {
    const result = multiDoseRemaining({
      doses: [
        { hoursFromStart: 0, doseMcg: 250 },
        { hoursFromStart: 4, doseMcg: 250 },
      ],
      halfLifeHours: 4,
      evaluateAtHours: 8,
    });
    // Dose 1: 250 * 0.5^2 = 62.5
    // Dose 2: 250 * 0.5^1 = 125
    // Total: 187.5
    expect(result).toBeCloseTo(187.5, 1);
  });

  it('ignores future-dated doses', () => {
    const result = multiDoseRemaining({
      doses: [
        { hoursFromStart: 0, doseMcg: 250 },
        { hoursFromStart: 100, doseMcg: 250 },
      ],
      halfLifeHours: 4,
      evaluateAtHours: 8,
    });
    expect(result).toBeCloseTo(62.5, 1);
  });

  it('returns 0 for empty dose list', () => {
    expect(
      multiDoseRemaining({ doses: [], halfLifeHours: 4, evaluateAtHours: 8 }),
    ).toBe(0);
  });
});
