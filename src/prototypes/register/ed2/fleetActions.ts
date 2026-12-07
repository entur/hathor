/**
 * Putting vehicles in fleets and taking them out (sketches 12, 12b, 12c), and the words that
 * say what happened. Pure functions over the prototype's rows; the page keeps the rows.
 */
import { withFleets, type RegisterFleet, type RegisterRow } from '../registerData.ts';

export type FleetMode = 'add' | 'remove';

/** "A", "A og B", "A, B og C". */
const AND_LIST = new Intl.ListFormat('nb', { type: 'conjunction' });
export const andList = (items: readonly string[]) => AND_LIST.format(items);

/** A vehicle by its registration number, more by how many: "BR 40211", "3 kjøretøy". */
export const vehiclesText = (rows: readonly RegisterRow[]) =>
  rows.length === 1 ? rows[0].registrationNumber : `${rows.length} kjøretøy`;

/** The confirm button names where they go: "Reserve Agder", "2 flåter". */
export const fleetsText = (fleets: readonly RegisterFleet[]) =>
  fleets.length === 1 ? fleets[0].name : `${fleets.length} flåter`;

/** "1 kontraktsflåte", "3 kontraktsflåter". */
export const contractFleetsText = (n: number) => `${n} kontraktsflåte${n === 1 ? '' : 'r'}`;

/** A fleet's agreement number, or that it has none: "AVT-2025-114", "Lokal flåte". */
export const agreementText = (f: RegisterFleet) =>
  f.contract ? f.contract.replace(/^Avtale /, '') : 'Lokal flåte';

export const isIn = (row: RegisterRow, fleet: RegisterFleet) =>
  row.fleets.some(f => f.name === fleet.name);

/** How many vehicles each fleet holds, by name. */
export const fleetCounts = (rows: readonly RegisterRow[]) => {
  const counts = new Map<string, number>();
  for (const r of rows) for (const f of r.fleets) counts.set(f.name, (counts.get(f.name) ?? 0) + 1);
  return counts;
};

export interface FleetChange {
  next: RegisterRow[];
  /** The rows that changed, as they were: what Undo puts back. */
  before: RegisterRow[];
  /** What happened, in words (sketch 12c). */
  text: string;
}

/**
 * The chosen vehicles put in, or taken out of, the chosen fleets. A vehicle already in (or not
 * in) a fleet is left as it is: "Kjøretøyene blir værende i flåtene de allerede er i".
 *
 * @param {FleetMode} mode add or remove
 * @param {readonly RegisterRow[]} rows every row
 * @param {readonly RegisterRow[]} chosen the vehicles to change
 * @param {readonly RegisterFleet[]} fleets the fleets
 * @returns {FleetChange} the new rows, the old ones and the message
 */
export function changeFleets(
  mode: FleetMode,
  rows: readonly RegisterRow[],
  chosen: readonly RegisterRow[],
  fleets: readonly RegisterFleet[]
): FleetChange {
  const ids = new Set(chosen.map(r => r.id));
  const names = fleets.map(f => f.name);
  const out = new Set(names);
  const before: RegisterRow[] = [];
  const next = rows.map(r => {
    if (!ids.has(r.id)) return r;
    const fleetsNow =
      mode === 'add'
        ? [...r.fleets, ...fleets.filter(f => !isIn(r, f))]
        : r.fleets.filter(f => !out.has(f.name));
    if (fleetsNow.length === r.fleets.length) return r;
    before.push(r);
    return withFleets(r, fleetsNow);
  });
  const verb = mode === 'add' ? 'lagt i' : 'fjernet fra';
  return { next, before, text: `${vehiclesText(before)} er ${verb} ${andList(names)}.` };
}

/** Undo: the changed rows as they were. */
export const restoreRows = (rows: readonly RegisterRow[], before: readonly RegisterRow[]) => {
  const old = new Map(before.map(r => [r.id, r]));
  return rows.map(r => old.get(r.id) ?? r);
};

/** What the last change did, until the next one (sketch 12c): shown where it was made, with
 *  Undo. It stays: a message with an action must not go away by itself (WCAG 2.2.1). */
export interface FleetStatus {
  /** Changes with every message, so the same words twice still count as new. */
  id: number;
  text: string;
  /** In the table's bar or in the details panel. */
  where: 'table' | 'panel';
  /** The bar's message: the ticked rows it is about (`selectionKey`). Ticked otherwise, and
   *  it is not shown. */
  about?: string;
  undo?: () => void;
  /** Where focus goes when it shows: to Undo when the control used is gone (a "Fjern" whose
   *  fleet left the list), to the message after Undo. Otherwise it stays put. */
  focus?: 'undo' | 'text';
}

/** The ticked rows as one value, to tell whether a message is about them. */
export const selectionKey = (rows: readonly RegisterRow[]) => rows.map(r => r.id).join();
