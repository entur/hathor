import { describe, expect, it } from 'vitest';
import { validate } from '@entur/iteru-3dbus/core';
import { isDoubleDecker, shapeOf, type ShapeFacts } from './busShape.ts';

const facts = (lengthMm: number, over: Partial<ShapeFacts> = {}): ShapeFacts => ({
  lengthMm,
  widthMm: 2_550,
  heightMm: 3_200,
  lowFloor: false,
  doubleDecker: false,
  ...over,
});
const axleCount = (lengthMm: number, over?: Partial<ShapeFacts>) =>
  shapeOf(facts(lengthMm, over)).sections.reduce((n, s) => n + s.axles_mm.length, 0);
const leaves = (lengthMm: number, over?: Partial<ShapeFacts>) =>
  shapeOf(facts(lengthMm, over)).sections.flatMap(s => (s.doors_hint ?? []).map(d => d.leaves));

describe('shapeOf', () => {
  it.each([12_000, 7_500])('a bus under 13 m is one section, two axles, doors 2+2: %i', L => {
    const { sections } = shapeOf(facts(L));
    expect(sections).toHaveLength(1);
    expect(sections[0].axles_mm).toHaveLength(2);
    expect(leaves(L)).toEqual([2, 2]);
  });

  it.each([13_000, 14_999])('13 m up to 15 m is rigid, three axles, doors 2+2+2: %i', L => {
    expect(shapeOf(facts(L)).sections).toHaveLength(1);
    expect(axleCount(L)).toBe(3);
    expect(leaves(L)).toEqual([2, 2, 2]);
  });

  it.each([15_000, 20_000])('15 m to 20 m is articulated: two sections, three axles: %i', L => {
    const { sections } = shapeOf(facts(L));
    expect(sections).toHaveLength(2);
    expect(sections[1].bellows_ahead_mm).toBe(600);
    expect(axleCount(L)).toBe(3);
    expect(leaves(L)).toEqual([2, 2, 2]);
  });

  it.each([20_001, 30_000])('above 20 m is three sections, four axles, doors 2+2+2+2: %i', L => {
    const { sections } = shapeOf(facts(L));
    expect(sections).toHaveLength(3);
    expect(axleCount(L)).toBe(4);
    expect(leaves(L)).toEqual([2, 2, 2, 2]);
    const bellows = sections.reduce((n, s) => n + (s.bellows_ahead_mm ?? 0), 0);
    expect(sections.reduce((n, s) => n + s.length_mm, bellows)).toBe(L);
  });

  it.each([
    [12_000, 2],
    [13_000, 3],
    [25_000, 3],
  ])('a double-decker is rigid at any length, with the upper band: %i m', (L, axles) => {
    const f = facts(L, { heightMm: 4_300, doubleDecker: true });
    const shape = shapeOf(f);
    expect(shape.sections).toHaveLength(1);
    expect(axleCount(L, f)).toBe(axles);
    expect(shape.upper_win_band_height_mm).toBe(Math.round((4_300 * 0.2) / 50) * 50);
  });

  it('tyre follows length and decks, always twin at the rear', () => {
    expect(shapeOf(facts(9_000)).tyre).toEqual({ size: '235/75 R17.5', rear_twin: true });
    expect(shapeOf(facts(12_000)).tyre).toEqual({ size: '295/80 R22.5', rear_twin: true });
    expect(shapeOf(facts(12_000, { doubleDecker: true, heightMm: 4_300 })).tyre).toEqual({
      size: '315/70 R22.5',
      rear_twin: true,
    });
  });

  it('low floor widens the window band', () => {
    expect(shapeOf(facts(12_000, { lowFloor: true })).win_band_height_mm).toBe(1_500);
    expect(shapeOf(facts(12_000)).win_band_height_mm).toBe(1_250);
  });

  it('every shape the table gives is valid for the package', () => {
    const rejected: string[] = [];
    for (let L = 7_500; L <= 30_000; L += 250)
      for (const heightMm of [1_600, 3_200, 4_000, 4_300, 6_000])
        for (const lowFloor of [false, true]) {
          const f = facts(L, { heightMm, lowFloor, doubleDecker: isDoubleDecker(heightMm) });
          const inp = {
            schema_version: '3.0' as const,
            width_mm: f.widthMm,
            height_mm: heightMm,
            base_color: { hex: '#FFFFFF' },
            ...shapeOf(f),
          };
          const errs = validate(inp);
          if (errs.length > 0)
            rejected.push(`${L} mm, ${heightMm} mm high, low ${lowFloor}: ${errs[0]}`);
        }
    expect(rejected).toEqual([]);
  });
});

describe('isDoubleDecker', () => {
  it('infers from height and lets an explicit flag win', () => {
    expect(isDoubleDecker(4_000)).toBe(true);
    expect(isDoubleDecker(3_999)).toBe(false);
    expect(isDoubleDecker(4_300, false)).toBe(false);
    expect(isDoubleDecker(3_200, true)).toBe(true);
    expect(isDoubleDecker(3_200, null)).toBe(false);
  });
});
