import { describe, it, expect } from 'vitest';
import type { Vehicle } from '../../types/vehicle.ts';
import { fleetName, formatDay, NO_VALUE, toRegisterRow } from './vehicleRegisterRow.ts';

const owner = (ref: string) => (ref === 'NOG:Authority:1' ? 'Vy Buss AS' : ref);

describe('toRegisterRow', () => {
  it('folds the model and the fleets into the row', () => {
    const v: Vehicle = {
      id: 'NMR:Vehicle:1',
      dataOwnerRef: 'NOG:Authority:1',
      registrationNumber: 'EB 12341',
      operationalNumber: '2101',
      changed: '2026-11-09T10:15:00',
      transportType: {
        id: 'NMR:VehicleType:2',
        name: { value: 'Volvo 8900 LE' },
        transportMode: 'BUS',
      },
      fleets: [
        { id: 'NMR:Fleet:1', name: { value: 'Kristiansand bybuss' }, fleetKind: 'PHYSICAL' },
        { id: 'NMR:Fleet:9', fleetKind: 'PHYSICAL' },
      ],
    };
    expect(toRegisterRow(v, owner)).toMatchObject({
      id: 'NMR:Vehicle:1',
      registrationNumber: 'EB 12341',
      modelName: 'Volvo 8900 LE',
      modelId: 'NMR:VehicleType:2',
      transportMode: 'BUS',
      owner: 'Vy Buss AS',
      // A fleet without a name reads by its id, so search and filter still find it.
      fleetList: ['Kristiansand bybuss', 'NMR:Fleet:9'],
      // Sobek's date-time: the register shows the day.
      changed: '2026-11-09',
    });
  });

  it('gives a bare vehicle empty strings, an unknown mode and no fleets', () => {
    expect(toRegisterRow({ id: 'NMR:Vehicle:2' }, owner)).toEqual({
      id: 'NMR:Vehicle:2',
      registrationNumber: '',
      operationalNumber: '',
      modelName: '',
      modelId: '',
      transportMode: 'UNKNOWN',
      owner: '',
      fleets: [],
      fleetList: [],
      chassisNumber: '',
      buildDate: '',
      registrationDate: '',
      changed: '',
      description: '',
    });
  });
});

describe('formatDay', () => {
  it('writes a day the way the language does, with no time zone shift', () => {
    expect(formatDay('2026-11-09', 'nb')).toBe('09.11.2026');
    expect(formatDay('2026-01-01T23:59:00', 'nb')).toBe('01.01.2026');
  });
  it('says nothing for no date', () => {
    expect(formatDay('', 'nb')).toBe(NO_VALUE);
  });
});

describe('fleetName', () => {
  it('falls back to the id', () => {
    expect(fleetName({ id: 'NMR:Fleet:1', fleetKind: 'PHYSICAL' })).toBe('NMR:Fleet:1');
  });
});
