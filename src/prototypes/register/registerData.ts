/**
 * Prototype data for the register landing page (v7 sketch 01). Not Sobek's shape and not
 * hathor's types: v7 collapses vehicle type, model and vehicle into one row in the UI, so a
 * row here is a vehicle with its model and fleets folded in. Hard-coded, deterministic.
 */
import type { FieldSpec } from '../../components/collection/index.ts';
import i18next from 'i18next';
import { transportModeLabelKey, type TransportMode } from '../../data/netex/transportMode.ts';

/** An ISO date as Norwegians write it: 2026-11-09 → 09.11.2026. */
export const norwegianDate = (iso: string) => iso.split('-').reverse().join('.');

/** A transport mode in the current language: "Buss". */
export const modeText = (mode: TransportMode) => i18next.t(transportModeLabelKey(mode));

/** A fleet a vehicle is in; `contract` is the agreement it serves, if any. */
export interface RegisterFleet {
  name: string;
  contract?: string;
  /** The line under the fleet in the details panel (sketch 10): agreement and link. */
  detail: string;
  /** Set when the fleet has an agreement whose requirements the vehicle meets. */
  meetsRequirements?: boolean;
}

/** One row of the register: a vehicle, its model and its fleets. */
export interface RegisterRow {
  /** The row's identity (the collection keys rows on it and shows it compact). */
  id: string;
  /** The same id, shown whole in the NMR-ID column as the sketch has it. */
  nmrId: string;
  registrationNumber: string;
  operationalNumber: string;
  model: RegisterModel;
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

/** A model: what its vehicles share. `summary` is the details panel's one-line description. */
export interface RegisterModel {
  id: string;
  name: string;
  summary: string;
}

const MODELS: RegisterModel[] = [
  {
    id: 'NMR:VehicleType:2',
    name: 'Volvo 8900 LE',
    summary:
      'Buss · 12,0 m · Lavgulv · Forbrenningsmotor, HVO · Euro VI · 45 sitte- og 40 ståplasser',
  },
  {
    id: 'NMR:VehicleType:5',
    name: 'Solaris Urbino 12 electric',
    summary: 'Buss · 12,0 m · Lavgulv · Elektrisk · 33 sitte- og 52 ståplasser',
  },
  {
    id: 'NMR:VehicleType:7',
    name: "MAN Lion's City 12 E",
    summary: 'Buss · 12,2 m · Lavgulv · Elektrisk · 37 sitte- og 51 ståplasser',
  },
  {
    id: 'NMR:VehicleType:9',
    name: 'Scania Citywide LF',
    summary:
      'Buss · 12,0 m · Lavgulv · Forbrenningsmotor, biogass · Euro VI · 41 sitte- og 45 ståplasser',
  },
];
const OWNERS = ['Vy Buss AS', 'Tide Buss AS', 'Boreal Buss AS'];
const KRS: RegisterFleet = {
  name: 'Kristiansand bybuss',
  contract: 'Avtale AVT-2025-114',
  detail: 'Avtale AVT-2025-114 · koblet til kontraktsflåten Bybuss Kristiansand',
  meetsRequirements: true,
};
const RESERVE: RegisterFleet = { name: 'Reserve Agder', detail: 'Lokal flåte – ingen avtale' };
const TBG: RegisterFleet = {
  name: 'Tønsberg by',
  contract: 'Avtale AVT-2023-071',
  detail: 'Avtale AVT-2023-071 · ingen kontraktsflåte koblet ennå',
};
/** A fleet with an agreement that nothing is in yet (sketch 12). */
const KRR: RegisterFleet = {
  name: 'Kristiansand regionbuss',
  contract: 'Avtale AVT-2025-115',
  detail: 'Avtale AVT-2025-115 · ingen kontraktsflåte koblet ennå',
};
/** The operator's own fleets, the ones vehicles can be put in (sketch 12). Contract fleets
 *  hold requirements, not vehicles, so they are not here. */
export const OWN_FLEETS: readonly RegisterFleet[] = [KRS, KRR, RESERVE, TBG];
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

/** The Kjøretøy view's filter choices (sketch 01). */
export const VEHICLE_FILTER_OPTIONS = {
  fleet: OWN_FLEETS.map(f => f.name),
  model: MODELS.map(m => m.name),
  owner: OWNERS,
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

/** A fleet's kind, as the Type column and its filter name it. */
export const FLEET_KINDS = ['Kontraktsflåte', 'Flåte'] as const;
export type FleetKind = (typeof FLEET_KINDS)[number];

/** "22 kjøretøy", "1 type", "2 typer": a fleet's Innhold. */
export const contentText = ({ count, of }: FleetRow['content']) =>
  of === 'kjøretøy' ? `${count}\u00a0kjøretøy` : `${count}\u00a0type${count === 1 ? '' : 'r'}`;

/** A fleet in the Flåter view (sketch 02): its agreement, counterparty and the fleet on the
 *  other side of the same agreement. */
export interface FleetRow {
  id: string;
  name: string;
  kind: FleetKind;
  agreement?: { name: string; number: string };
  counterparty?: string;
  /** Vehicles in a fleet; contractual vehicle types (however many of each) in a contract fleet. */
  content: { count: number; of: 'kjøretøy' | 'typer' };
  /** The fleet on the other side of the agreement, or why there is none. */
  link:
    { to: string; id: string; kind: FleetKind; owner: string } | { none: string; action?: string };
  /** Sort / search / filter texts. */
  agreementText: string;
  counterpartyText: string;
  /** What "Koblet til" shows, so it sorts by that. */
  linkText: string;
}

const fleet = (r: Omit<FleetRow, 'agreementText' | 'counterpartyText' | 'linkText'>): FleetRow => ({
  ...r,
  agreementText: r.agreement ? `${r.agreement.name} ${r.agreement.number}` : 'Ingen avtale',
  counterpartyText: r.counterparty ?? '',
  linkText: 'to' in r.link ? r.link.to : r.link.none,
});

/** The five fleets of sketch 02. */
export const FLEET_ROWS: FleetRow[] = [
  fleet({
    id: 'CVT:Fleet:1',
    name: 'Bybuss Kristiansand',
    kind: 'Kontraktsflåte',
    agreement: { name: 'Buss Kristiansand 2025–2035', number: 'AVT-2025-114' },
    counterparty: 'AKT',
    content: { count: 1, of: 'typer' },
    link: { to: 'Kristiansand bybuss', id: 'NMR:Fleet:1', kind: 'Flåte', owner: 'Vy Buss AS' },
  }),
  fleet({
    id: 'NMR:Fleet:1',
    name: 'Kristiansand bybuss',
    kind: 'Flåte',
    agreement: { name: 'Buss Kristiansand 2025–2035', number: 'AVT-2025-114' },
    counterparty: 'AKT',
    content: { count: 22, of: 'kjøretøy' },
    link: { to: 'Bybuss Kristiansand', id: 'CVT:Fleet:1', kind: 'Kontraktsflåte', owner: 'AKT' },
  }),
  fleet({
    id: 'CVT:Fleet:2',
    name: 'Regionbuss Kristiansand',
    kind: 'Kontraktsflåte',
    agreement: { name: 'Regionbuss Kristiansand 2025–2035', number: 'AVT-2025-115' },
    counterparty: 'AKT',
    content: { count: 2, of: 'typer' },
    link: { none: 'Ingen flåte fra motpart ennå', action: 'Opprett flåte for avtalen' },
  }),
  fleet({
    id: 'NMR:Fleet:2',
    name: 'Tønsberg by',
    kind: 'Flåte',
    agreement: { name: 'Buss Vestfold 2023–2033', number: 'AVT-2023-071' },
    counterparty: 'Vestfold fylkeskommune',
    content: { count: 41, of: 'kjøretøy' },
    link: { none: 'Ingen kontraktsflåte fra motpart ennå' },
  }),
  fleet({
    id: 'NMR:Fleet:3',
    name: 'Reserve Agder',
    kind: 'Flåte',
    content: { count: 6, of: 'kjøretøy' },
    link: { none: 'Ikke aktuelt – lokal flåte uten avtale' },
  }),
];

/** A contractual vehicle in the Kontraktskjøretøy view (sketch 17): a set of requirements
 *  reused across agreements. */
export interface ContractRow {
  id: string;
  name: string;
  transportMode: TransportMode;
  requirements: string;
  /** Where it is used: fleet count and agreement numbers, or not in use. */
  usedIn: { fleets: number; agreements: readonly string[]; others?: number } | null;
  /** The organisation it belongs to. */
  owner: string;
  changed: string;
  /** Who changed it last: a user name, as Sobek stores it, not the organisation. */
  changedBy: string;
  /** Search text: the agreement numbers, or "Ikke i bruk". */
  usedInText: string;
  /** What "Brukes i" shows first, so it sorts by that. */
  usedInSort: string;
}

const contract = (r: Omit<ContractRow, 'usedInText' | 'usedInSort'>): ContractRow => ({
  ...r,
  usedInText: r.usedIn ? r.usedIn.agreements.join(', ') : 'Ikke i bruk',
  usedInSort: r.usedIn ? String(r.usedIn.fleets).padStart(3, '0') : '000',
});

/** The contractual vehicles of sketch 17, and the electric regional bus of sketch 02e. */
export const CONTRACT_ROWS: ContractRow[] = [
  contract({
    id: 'CVT:VehicleType:1',
    name: 'Bybuss klasse I',
    transportMode: 'BUS',
    requirements: 'Lavgulv · minst 40 sitteplasser · minst 1 rullestolplass · Euro VI',
    usedIn: { fleets: 2, agreements: ['AVT-2025-114'], others: 1 },
    owner: 'AKT',
    changed: '2026-11-14',
    changedBy: 'kari.nordmann',
  }),
  contract({
    id: 'CVT:VehicleType:3',
    name: 'Regionbuss klasse II',
    transportMode: 'BUS',
    requirements: 'Minst 45 sitteplasser · minst 20 ståplasser · Euro VI',
    usedIn: { fleets: 1, agreements: ['AVT-2025-115'] },
    owner: 'AKT',
    changed: '2026-11-05',
    changedBy: 'kari.nordmann',
  }),
  contract({
    id: 'CVT:VehicleType:5',
    name: 'Regionbuss klasse II – elektrisk',
    transportMode: 'BUS',
    requirements: 'Minst 45 sitteplasser · minst 20 ståplasser · nullutslipp',
    usedIn: { fleets: 1, agreements: ['AVT-2025-115'] },
    owner: 'AKT',
    changed: '2026-10-28',
    changedBy: 'kari.nordmann',
  }),
  contract({
    id: 'CVT:VehicleType:4',
    name: 'Minibuss bestillingstransport',
    transportMode: 'BUS',
    requirements: 'Minst 8 sitteplasser · rullestolheis',
    usedIn: null,
    owner: 'Vy Buss AS',
    changed: '2026-11-02',
    changedBy: 'ola.nordmann',
  }),
];

/** Field mappings for the Flåter and Kontraktskjøretøy collections. */
export const fleetFields = {
  name: { kind: 'text', path: ['name'] },
  kind: { kind: 'text', path: ['kind'] },
  agreementText: { kind: 'text', path: ['agreementText'] },
  counterpartyText: { kind: 'text', path: ['counterpartyText'] },
  content: { kind: 'number', path: ['content', 'count'] },
  link: { kind: 'text', path: ['linkText'] },
} satisfies Record<string, FieldSpec>;
export type FleetField = keyof typeof fleetFields;

export const contractFields = {
  name: { kind: 'text', path: ['name'] },
  transportMode: { kind: 'text', path: ['transportMode'] },
  requirements: { kind: 'text', path: ['requirements'] },
  usedInText: { kind: 'text', path: ['usedInSort'] },
  owner: { kind: 'text', path: ['owner'] },
  changed: { kind: 'date', path: ['changed'] },
} satisfies Record<string, FieldSpec>;
export type ContractField = keyof typeof contractFields;

/** The row with other fleets: `fleetList` (what search and the filter read) follows. */
export const withFleets = (row: RegisterRow, fleets: RegisterFleet[]): RegisterRow => ({
  ...row,
  fleets,
  fleetList: fleets.map(f => f.name),
});
