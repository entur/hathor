// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import i18n from 'i18next';
import { afterEach, describe, expect, it } from 'vitest';
import { toRegisterRow } from './vehicleRegisterRow.ts';
import { useVehicleRegisterConfig } from './useVehicleRegisterConfig.tsx';
import type { Vehicle } from '../../types/vehicle.ts';

const rows = [
  { id: 'NMR:Vehicle:1', transportType: { id: 'T:1', transportMode: 'BUS' }, fleets: [] },
  { id: 'NMR:Vehicle:2', transportType: { id: 'T:2', transportMode: 'RAIL' }, fleets: [] },
].map(v => toRegisterRow(v as unknown as Vehicle, ref => ref));

const filtersIn = (language: string) => {
  void i18n.changeLanguage(language);
  const { filters } = renderHook(() => useVehicleRegisterConfig(rows)).result.current;
  const byKey = (key: string) => filters.find(f => f.key === key)!;
  const options = (key: string) => {
    const o = byKey(key).options;
    return typeof o === 'function' ? o() : o;
  };
  return { byKey, options };
};

describe('the vehicle filters keep the address stable across languages', () => {
  afterEach(() => i18n.changeLanguage('en'));

  it('matches a row on the transport mode, not on its translated name', async () => {
    await i18n.changeLanguage('nb');
    const nb = filtersIn('nb');
    const en = filtersIn('en');
    expect(nb.byKey('transportMode').values(rows[0])).toEqual(['BUS']);
    expect(en.byKey('transportMode').values(rows[0])).toEqual(['BUS']);
    // The same values in both languages; only the labels differ.
    const values = (o: ReturnType<typeof nb.options>) =>
      o.map(x => (typeof x === 'string' ? x : x.value)).sort();
    expect(values(nb.options('transportMode'))).toEqual(['BUS', 'RAIL']);
    expect(values(en.options('transportMode'))).toEqual(['BUS', 'RAIL']);
    expect(JSON.stringify(nb.options('transportMode'))).not.toEqual(
      JSON.stringify(en.options('transportMode'))
    );
  });

  it('keeps "no fleet" under one key in every language', () => {
    const nb = filtersIn('nb');
    const en = filtersIn('en');
    expect(nb.byKey('more').values(rows[0])).toEqual(en.byKey('more').values(rows[0]));
    expect(nb.byKey('more').values(rows[0])).toHaveLength(1);
  });
});
