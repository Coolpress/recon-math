import { describe, it, expect } from 'vitest';
import {
  reconstitute,
  fromConcentration,
  dosesPerVial,
  syringeUnits,
} from '../src/reconstitute.js';

describe('reconstitute', () => {
  it('BPC-157: 5mg + 2mL bac water + 250mcg dose = 10 units (U100)', () => {
    const r = reconstitute({
      vialStrengthMg: 5,
      bacWaterMl: 2,
      targetDoseMcg: 250,
      syringeType: 'U100',
    });
    expect(r.concentrationMcgPerMl).toBe(2500);
    expect(r.volumeMl).toBe(0.1);
    expect(r.syringeUnits).toBe(10);
    expect(r.dosesPerVial).toBe(20);
  });

  it('BPC-157: 5mg + 1mL bac water + 250mcg dose = 5 units (U100)', () => {
    const r = reconstitute({
      vialStrengthMg: 5,
      bacWaterMl: 1,
      targetDoseMcg: 250,
      syringeType: 'U100',
    });
    expect(r.concentrationMcgPerMl).toBe(5000);
    expect(r.volumeMl).toBe(0.05);
    expect(r.syringeUnits).toBe(5);
  });

  it('Tirzepatide: 10mg + 2mL bac water + 2.5mg dose = 50 units (U100)', () => {
    const r = reconstitute({
      vialStrengthMg: 10,
      bacWaterMl: 2,
      targetDoseMcg: 2500,
      syringeType: 'U100',
    });
    expect(r.concentrationMcgPerMl).toBe(5000);
    expect(r.syringeUnits).toBe(50);
    expect(r.dosesPerVial).toBe(4);
  });

  it('U40 syringe produces 40 units per mL', () => {
    const r = reconstitute({
      vialStrengthMg: 5,
      bacWaterMl: 2,
      targetDoseMcg: 250,
      syringeType: 'U40',
    });
    expect(r.syringeUnits).toBe(4);
  });

  it('1mL syringe returns null for syringeUnits but has volume', () => {
    const r = reconstitute({
      vialStrengthMg: 5,
      bacWaterMl: 2,
      targetDoseMcg: 250,
      syringeType: '1mL',
    });
    expect(r.syringeUnits).toBe(null);
    expect(r.volumeMlDisplay).toBe(0.1);
  });

  it('CJC/Ipa blend: 10mg total + 2mL bac water + 400mcg total = 8 units', () => {
    const r = reconstitute({
      vialStrengthMg: 10,
      bacWaterMl: 2,
      targetDoseMcg: 400,
      syringeType: 'U100',
    });
    expect(r.syringeUnits).toBe(8);
  });

  it('throws on invalid vial strength', () => {
    expect(() =>
      reconstitute({ vialStrengthMg: 0, bacWaterMl: 2, targetDoseMcg: 250, syringeType: 'U100' }),
    ).toThrow();
    expect(() =>
      reconstitute({ vialStrengthMg: -1, bacWaterMl: 2, targetDoseMcg: 250, syringeType: 'U100' }),
    ).toThrow();
  });

  it('throws on invalid bac water', () => {
    expect(() =>
      reconstitute({ vialStrengthMg: 5, bacWaterMl: 0, targetDoseMcg: 250, syringeType: 'U100' }),
    ).toThrow();
  });

  it('throws on invalid target dose', () => {
    expect(() =>
      reconstitute({ vialStrengthMg: 5, bacWaterMl: 2, targetDoseMcg: 0, syringeType: 'U100' }),
    ).toThrow();
  });

  it('handles fractional doses correctly', () => {
    const r = reconstitute({
      vialStrengthMg: 5,
      bacWaterMl: 2,
      targetDoseMcg: 125,
      syringeType: 'U100',
    });
    expect(r.syringeUnits).toBe(5);
  });
});

describe('fromConcentration', () => {
  it('GLP-1 5 mg/mL pre-mixed at 2.5 mg dose = 0.5 mL = 50 units U100', () => {
    const r = fromConcentration({
      concentrationMgPerMl: 5,
      targetDoseMg: 2.5,
      syringeType: 'U100',
    });
    expect(r.volumeMl).toBe(0.5);
    expect(r.syringeUnits).toBe(50);
  });

  it('returns null syringeUnits for 1mL syringe type', () => {
    const r = fromConcentration({
      concentrationMgPerMl: 10,
      targetDoseMg: 5,
      syringeType: '1mL',
    });
    expect(r.syringeUnits).toBe(null);
    expect(r.volumeMl).toBe(0.5);
  });

  it('throws on invalid concentration', () => {
    expect(() =>
      fromConcentration({ concentrationMgPerMl: 0, targetDoseMg: 1, syringeType: 'U100' }),
    ).toThrow();
  });
});

describe('dosesPerVial', () => {
  it('5 mg vial / 250 mcg dose = 20 doses', () => {
    expect(dosesPerVial({ vialStrengthMg: 5, targetDoseMcg: 250 })).toBe(20);
  });
  it('10 mg vial / 2.5 mg dose = 4 doses', () => {
    expect(dosesPerVial({ vialStrengthMg: 10, targetDoseMcg: 2500 })).toBe(4);
  });
  it('floors fractional doses', () => {
    expect(dosesPerVial({ vialStrengthMg: 5, targetDoseMcg: 333 })).toBe(15);
  });
});

describe('syringeUnits', () => {
  it('0.1 mL on U100 = 10 units', () => {
    expect(syringeUnits({ volumeMl: 0.1, syringeType: 'U100' })).toBe(10);
  });
  it('0.1 mL on U40 = 4 units', () => {
    expect(syringeUnits({ volumeMl: 0.1, syringeType: 'U40' })).toBe(4);
  });
  it('1mL syringe returns null', () => {
    expect(syringeUnits({ volumeMl: 0.5, syringeType: '1mL' })).toBe(null);
  });
});
