import { describe, it, expect } from 'vitest';
import { changedVehicleIds, groupSteps, invertMode, planFleetChange } from './fleetChange.ts';

const A = { id: 'NMR:Fleet:1', name: 'Kristiansand bybuss' };
const B = { id: 'NMR:Fleet:2', name: 'Reserve Agder' };
const v1 = { id: 'NMR:Vehicle:1', fleetIds: [A.id] };
const v2 = { id: 'NMR:Vehicle:2', fleetIds: [] };

describe('planFleetChange', () => {
  it('adds only the vehicles that are not in the fleet yet', () => {
    expect(planFleetChange('add', [v1, v2], [A, B])).toEqual([
      { fleetId: A.id, fleetName: A.name, vehicleIds: [v2.id] },
      { fleetId: B.id, fleetName: B.name, vehicleIds: [v1.id, v2.id] },
    ]);
  });

  it('removes only the vehicles that are in the fleet', () => {
    expect(planFleetChange('remove', [v1, v2], [A, B])).toEqual([
      { fleetId: A.id, fleetName: A.name, vehicleIds: [v1.id] },
    ]);
  });

  it('plans nothing when nothing would change', () => {
    expect(planFleetChange('add', [v1], [A])).toEqual([]);
    expect(planFleetChange('remove', [v2], [A])).toEqual([]);
  });
});

describe('invertMode and changedVehicleIds', () => {
  it('undoes a step the other way round', () => {
    expect(invertMode('add')).toBe('remove');
    expect(invertMode('remove')).toBe('add');
  });

  it('counts a vehicle once however many fleets it changes in', () => {
    const steps = planFleetChange('add', [v2], [A, B]);
    expect(changedVehicleIds(steps)).toEqual([v2.id]);
  });
});

describe('groupSteps', () => {
  it('keeps who went into which fleet: different vehicles are different groups', () => {
    // One vehicle changes in A, two in B (v1 is already in A).
    const steps = planFleetChange('add', [v1, v2], [A, B]);
    expect(groupSteps(steps)).toEqual([
      { vehicleIds: [v2.id], fleetNames: [A.name] },
      { vehicleIds: [v1.id, v2.id], fleetNames: [B.name] },
    ]);
  });

  it('joins the fleets that changed for the same vehicles', () => {
    const steps = planFleetChange('add', [v2], [A, B]);
    expect(groupSteps(steps)).toEqual([{ vehicleIds: [v2.id], fleetNames: [A.name, B.name] }]);
  });

  it('is empty for no steps', () => {
    expect(groupSteps([])).toEqual([]);
  });
});
