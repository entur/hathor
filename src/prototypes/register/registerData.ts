/**
 * Prototype data for the register landing page (v7 sketch 01). Not Sobek's shape and not
 * hathor's types: v7 collapses vehicle type, model and vehicle into one row in the UI, so a
 * row here is a vehicle with its model and fleets folded in. Hard-coded, deterministic.
 */
import type { FieldSpec } from '../../components/collection/index.ts';
import type { TransportMode } from '../../data/netex/transportMode.ts';

/** A fleet a vehicle is in; `contract` is the agreement it serves, if any. */
export interface RegisterFleet {
  name: string;
  contract?: string;
}

/** One row of the register: a vehicle, its model and its fleets. */
export interface RegisterRow {
  /** The row's identity (the collection keys rows on it and shows it compact). */
  id: string;
  /** The same id, shown whole in the NMR-ID column as the sketch has it. */
  nmrId: string;
  registrationNumber: string;
  operationalNumber: string;
  model: { id: string; name: string };
  transportMode: TransportMode;
  owner: string;
  fleets: RegisterFleet[];
  /** The fleet names, so search reads them. */
  fleetList: string[];
  chassisNumber: string;
  buildDate: string;
  registrationDate: string;
  /** Last changed, ISO date. */
  changed: string;
}

const MODELS = [
  { id: 'NMR:VehicleType:2', name: 'Volvo 8900 LE' },
  { id: 'NMR:VehicleType:5', name: 'Solaris Urbino 12 electric' },
  { id: 'NMR:VehicleType:7', name: "MAN Lion's City 12 E" },
  { id: 'NMR:VehicleType:9', name: 'Scania Citywide LF' },
];
const OWNERS = ['Vy Buss AS', 'Tide Buss AS', 'Boreal Buss AS'];
const KRS: RegisterFleet = { name: 'Kristiansand bybuss', contract: 'Avtale AVT-2025-114' };
const RESERVE: RegisterFleet = { name: 'Reserve Agder' };
const TBG: RegisterFleet = { name: 'Tønsberg by', contract: 'Avtale AVT-2023-071' };
// 0, 1 or 2 fleets, in a repeating pattern, as the sketch shows.
const FLEET_SETS: RegisterFleet[][] = [[KRS], [KRS, RESERVE], [KRS], [], [RESERVE], [TBG], []];
const DATES = ['2026-11-10', '2026-11-09', '2026-11-03', '2026-09-12', '2026-08-28'];
const PREFIXES = ['EB', 'EL', 'BR', 'TB'];

/** 40 vehicles: models, owners, fleets and dates in fixed cycles, so every story is the same. */
export const REGISTER_ROWS: RegisterRow[] = Array.from({ length: 40 }, (_, i) => {
  const fleets = FLEET_SETS[i % FLEET_SETS.length];
  return {
    id: `NMR:Vehicle:${5131 + i}`,
    nmrId: `NMR:Vehicle:${5131 + i}`,
    registrationNumber: `${PREFIXES[Math.floor(i / 10)]} ${12341 + i * 7}`,
    operationalNumber: String(2101 + i),
    model: MODELS[i % MODELS.length],
    transportMode: 'BUS',
    owner: OWNERS[i % OWNERS.length],
    fleets,
    fleetList: fleets.map(f => f.name),
    chassisNumber: `YV3T2U9A1PA${String(123401 + i)}`,
    buildDate: `2023-0${(i % 9) + 1}-12`,
    registrationDate: `2023-0${(i % 9) + 1}-28`,
    changed: DATES[i % DATES.length],
  };
});

/** Counts on the segmented control, as the sketch has them. */
export const REGISTER_COUNTS = { vehicles: REGISTER_ROWS.length, fleets: 5, contractual: 3 };

/** The filter chips over the table: what each filters on, and its choices. */
export const REGISTER_FILTERS = [
  { key: 'fleet', label: 'Flåte', options: [KRS.name, RESERVE.name, TBG.name] },
  { key: 'model', label: 'Modell', options: MODELS.map(m => m.name) },
  { key: 'transportMode', label: 'Transportmodus', options: ['Buss'] },
  { key: 'owner', label: 'Eier', options: OWNERS },
] as const;

export type RegisterFilterKey = (typeof REGISTER_FILTERS)[number]['key'];

/** A row's value for a filter chip, as the chip's options name it. */
export const filterValues = (row: RegisterRow, key: RegisterFilterKey): string[] => {
  switch (key) {
    case 'fleet':
      return row.fleetList;
    case 'model':
      return [row.model.name];
    case 'transportMode':
      return ['Buss'];
    case 'owner':
      return [row.owner];
  }
};

/** Field mapping for the prototype's collection. */
export const registerFields = {
  nmrId: { kind: 'text', path: ['nmrId'] },
  registrationNumber: { kind: 'text', path: ['registrationNumber'] },
  operationalNumber: { kind: 'text', path: ['operationalNumber'] },
  model: { kind: 'text', path: ['model', 'name'] },
  modelId: { kind: 'text', path: ['model', 'id'] },
  transportMode: { kind: 'enum', path: ['transportMode'], options: ['BUS'] },
  owner: { kind: 'text', path: ['owner'] },
  fleetList: { kind: 'enumMulti', path: ['fleetList'] },
  changed: { kind: 'date', path: ['changed'] },
  chassisNumber: { kind: 'text', path: ['chassisNumber'] },
  buildDate: { kind: 'date', path: ['buildDate'] },
  registrationDate: { kind: 'date', path: ['registrationDate'] },
} satisfies Record<string, FieldSpec>;

export type RegisterField = keyof typeof registerFields;
