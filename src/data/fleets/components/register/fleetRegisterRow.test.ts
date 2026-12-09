import { describe, it, expect } from 'vitest';
import type { Fleet } from '../../types/fleet.ts';
import { toFleetRows } from './fleetRegisterRow.ts';

const fleet = (over: Partial<Fleet> & Pick<Fleet, 'id' | 'fleetKind'>): Fleet => ({
  dataOwnerRef: 'NOG:Authority:1',
  sharedWithAll: false,
  sharedWith: [],
  memberIds: [],
  transportTypes: [],
  ...over,
});
const org = (ref: string) => (ref === 'NOG:Authority:1' ? 'Vy Buss AS' : ref);

describe('toFleetRows', () => {
  const physical = fleet({
    id: 'NMR:Fleet:1',
    fleetKind: 'PHYSICAL',
    name: { value: 'Kristiansand bybuss' },
    contractNumber: 'AVT-2025-114',
    memberIds: ['NMR:Vehicle:1', 'NMR:Vehicle:2'],
  });
  const contract = fleet({
    id: 'CVT:Fleet:1',
    fleetKind: 'CONTRACTUAL',
    name: { value: 'Bybuss Kristiansand' },
    contractNumber: 'AVT-2025-114',
    dataOwnerRef: 'NOG:Authority:2',
    transportTypes: [{ id: 'NMR:VehicleType:1' }],
  });

  it('links the fleets of the two kinds that share a contract number, both ways', () => {
    const [p, c] = toFleetRows([physical, contract], org);
    expect(p.link).toEqual({
      id: 'CVT:Fleet:1',
      name: 'Bybuss Kristiansand',
      kind: 'CONTRACTUAL',
      owner: 'NOG:Authority:2',
    });
    expect(c.link).toMatchObject({ id: 'NMR:Fleet:1', kind: 'PHYSICAL', owner: 'Vy Buss AS' });
    expect(p.linkText).toBe('Bybuss Kristiansand');
  });

  it('counts vehicles in a physical fleet and vehicle types in a contract fleet', () => {
    const [p, c] = toFleetRows([physical, contract], org);
    expect(p.count).toBe(2);
    expect(c.count).toBe(1);
  });

  it('links nothing without a contract number, or without a fleet of the other kind', () => {
    const local = fleet({ id: 'NMR:Fleet:3', fleetKind: 'PHYSICAL' });
    const lone = fleet({ ...physical, id: 'NMR:Fleet:4' });
    expect(toFleetRows([local, physical], org)[0].link).toBeUndefined();
    expect(toFleetRows([lone], org)[0]).toMatchObject({ link: undefined, linkText: '' });
  });

  it('reads a fleet without a name by its id', () => {
    expect(toFleetRows([local()], org)[0].name).toBe('NMR:Fleet:3');
    function local() {
      return fleet({ id: 'NMR:Fleet:3', fleetKind: 'PHYSICAL' });
    }
  });
});
