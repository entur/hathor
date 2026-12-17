import { describe, expect, it } from 'vitest';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import type { VehicleType } from '../../types/vehicleTypeTypes.ts';
import { requirementsOf, toContractualRows } from './contractualRegisterRow.ts';

const type = (over: Partial<VehicleType> = {}): VehicleType => ({
  id: 'CVT:VehicleType:1',
  version: 1,
  name: { value: 'Bybuss klasse I' },
  transportMode: 'BUS',
  ...over,
});

const fleet = (over: Partial<Fleet>): Fleet => ({
  id: 'AVT:Fleet:1',
  dataOwnerRef: 'AKT',
  fleetKind: 'CONTRACTUAL',
  sharedWithAll: false,
  sharedWith: [],
  memberIds: [],
  transportTypes: [],
  ...over,
});

describe('requirementsOf', () => {
  it('lists only the fields that have a value', () => {
    expect(
      requirementsOf(
        type({
          lowFloor: true,
          passengerCapacity: {
            seatingCapacity: 40,
            wheelchairPlaceCapacity: 1,
            standingCapacity: 0,
          },
          euroClass: 'EURO6',
          length: 12,
        })
      )
    ).toEqual([
      { key: 'lowFloor' },
      { key: 'seating', value: 40 },
      { key: 'wheelchair', value: 1 },
      { key: 'euro', value: 'EURO6' },
      { key: 'length', value: 12 },
    ]);
  });

  it('is not a requirement when low floor is false or left empty', () => {
    expect(requirementsOf(type({ lowFloor: false }))).toEqual([]);
    expect(requirementsOf(type())).toEqual([]);
  });
});

describe('toContractualRows', () => {
  it('finds the contract fleets that use the type, and only those', () => {
    const fleets = [
      fleet({
        id: 'AVT:Fleet:1',
        name: { value: 'Bybuss Kristiansand' },
        contractNumber: 'AVT-2025-114',
        transportTypes: [{ id: 'CVT:VehicleType:1' }],
      }),
      // A physical fleet is not an agreement, whatever it lists.
      fleet({
        id: 'NMR:Fleet:2',
        fleetKind: 'PHYSICAL',
        transportTypes: [{ id: 'CVT:VehicleType:1' }],
      }),
      fleet({ id: 'AVT:Fleet:3', transportTypes: [{ id: 'CVT:VehicleType:9' }] }),
    ];
    const [row] = toContractualRows([type()], fleets);
    expect(row).toMatchObject({
      id: 'CVT:VehicleType:1',
      name: 'Bybuss klasse I',
      usedInCount: 1,
      contractNumbers: ['AVT-2025-114'],
      usedIn: [{ id: 'AVT:Fleet:1', name: 'Bybuss Kristiansand', contractNumber: 'AVT-2025-114' }],
    });
  });

  it('is not in use when no contract fleet lists it', () => {
    expect(toContractualRows([type()], [])[0]).toMatchObject({ usedInCount: 0, usedIn: [] });
  });
});
