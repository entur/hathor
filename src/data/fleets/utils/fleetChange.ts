/**
 * Putting vehicles in fleets and taking them out: what a change would do, worked out before
 * anything is sent. Sobek's `addToFleet` / `removeFromFleet` take one fleet and its vehicles, so
 * a change to several fleets is one step each. A vehicle already in (or not in) a fleet is
 * left out of that fleet's step, so a message says only what changed, and Undo is the same
 * steps the other way round.
 */

export type FleetMode = 'add' | 'remove';

/** What a vehicle is, for a change: its id and the fleets it is in now. */
export interface ChangeVehicle {
  id: string;
  fleetIds: readonly string[];
}

/** One call to Sobek: these vehicles into, or out of, this fleet. */
export interface FleetStep {
  fleetId: string;
  fleetName: string;
  vehicleIds: string[];
}

/**
 * The steps a change takes.
 *
 * @param {FleetMode} mode add or remove
 * @param {readonly ChangeVehicle[]} vehicles the chosen vehicles, with their fleets now
 * @param {readonly { id: string; name: string }[]} fleets the chosen fleets
 * @returns {FleetStep[]} one step per fleet that changes; empty when nothing would
 */
export function planFleetChange(
  mode: FleetMode,
  vehicles: readonly ChangeVehicle[],
  fleets: readonly { id: string; name: string }[]
): FleetStep[] {
  return fleets.flatMap(f => {
    const vehicleIds = vehicles
      .filter(v => v.fleetIds.includes(f.id) === (mode === 'remove'))
      .map(v => v.id);
    return vehicleIds.length ? [{ fleetId: f.id, fleetName: f.name, vehicleIds }] : [];
  });
}

/** The same steps the other way: what Undo sends. */
export const invertMode = (mode: FleetMode): FleetMode => (mode === 'add' ? 'remove' : 'add');

/** The vehicles a plan touches, each once. */
export const changedVehicleIds = (steps: readonly FleetStep[]): string[] => [
  ...new Set(steps.flatMap(s => s.vehicleIds)),
];
