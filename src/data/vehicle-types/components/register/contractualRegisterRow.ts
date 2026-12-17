/**
 * The register's Kontraktskjøretøy row: a contractual vehicle type with what it asks for read
 * out as one line (Hovedkrav) and the contract fleets that use it found from the fleets.
 */
import type { FieldSpec } from '../../../../components/collection/index.ts';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import type { TransportMode } from '../../../netex/transportMode.ts';
import type { VehicleType } from '../../types/vehicleTypeTypes.ts';
import { vehicleTypeTitle } from '../../utils/vehicleTypeTitle.ts';

/** One requirement, by the translation key of its text and the value it asks for. */
export interface Requirement {
  key: 'lowFloor' | 'seating' | 'standing' | 'wheelchair' | 'pram' | 'euro' | 'length';
  /** The count, or the euro class as Sobek has it; unused for `lowFloor`. */
  value?: number | string;
}

/** A contract fleet that uses the type. */
export interface UsedIn {
  id: string;
  name: string;
  contractNumber: string;
}

export interface ContractualRegisterRow {
  id: string;
  name: string;
  transportMode?: TransportMode;
  description: string;
  /** What the type asks for, in the order the text reads. A field without a value is no requirement. */
  requirements: Requirement[];
  /** How many, for sorting the column that shows them as text. */
  requirementCount: number;
  usedIn: UsedIn[];
  usedInCount: number;
  /** The contract numbers, so the search and the "Brukes i avtale" filter read them. */
  contractNumbers: string[];
  created: string;
  changed: string;
  changedBy: string;
  length?: number;
}

/**
 * What a type asks for: only the fields that have a value ("Felt uten verdi er ikke krav").
 * Low floor only when it is required, not when it is explicitly not.
 *
 * @param {VehicleType} vt the contractual vehicle type
 * @returns {Requirement[]} the requirements, in reading order
 */
export function requirementsOf(vt: VehicleType): Requirement[] {
  const c = vt.passengerCapacity;
  const out: Requirement[] = [];
  if (vt.lowFloor) out.push({ key: 'lowFloor' });
  if (c?.seatingCapacity) out.push({ key: 'seating', value: c.seatingCapacity });
  if (c?.standingCapacity) out.push({ key: 'standing', value: c.standingCapacity });
  if (c?.wheelchairPlaceCapacity) out.push({ key: 'wheelchair', value: c.wheelchairPlaceCapacity });
  if (c?.pramPlaceCapacity) out.push({ key: 'pram', value: c.pramPlaceCapacity });
  if (vt.euroClass) out.push({ key: 'euro', value: vt.euroClass });
  if (vt.length) out.push({ key: 'length', value: vt.length });
  return out;
}

/**
 * The contractual vehicle types as register rows. A type is "used in" a contract fleet when
 * the fleet lists it among its transport types.
 *
 * @param {readonly VehicleType[]} types the contractual vehicle types
 * @param {readonly Fleet[]} fleets every fleet the organisation can see; only contract fleets count
 * @returns {ContractualRegisterRow[]} one row per type
 */
export function toContractualRows(
  types: readonly VehicleType[],
  fleets: readonly Fleet[]
): ContractualRegisterRow[] {
  const usedBy = new Map<string, UsedIn[]>();
  for (const f of fleets) {
    if (f.fleetKind !== 'CONTRACTUAL') continue;
    for (const tt of f.transportTypes) {
      const list = usedBy.get(tt.id) ?? [];
      list.push({ id: f.id, name: f.name?.value || f.id, contractNumber: f.contractNumber ?? '' });
      usedBy.set(tt.id, list);
    }
  }
  return types.map(vt => {
    const usedIn = usedBy.get(vt.id) ?? [];
    const requirements = requirementsOf(vt);
    return {
      id: vt.id,
      name: vehicleTypeTitle(vt),
      transportMode: vt.transportMode,
      description: vt.description?.value ?? '',
      requirements,
      requirementCount: requirements.length,
      usedIn,
      usedInCount: usedIn.length,
      contractNumbers: usedIn.map(u => u.contractNumber).filter(Boolean),
      created: vt.created ?? '',
      changed: vt.changed ?? '',
      changedBy: vt.changedBy ?? '',
      length: vt.length,
    };
  });
}

/** Field mapping of the Kontraktskjøretøy collection: sort, filter and search read these. */
export const contractualRegisterFields = {
  name: { kind: 'text', path: ['name'] },
  id: { kind: 'text', path: ['id'] },
  transportMode: { kind: 'text', path: ['transportMode'] },
  requirements: { kind: 'number', path: ['requirementCount'] },
  usedIn: { kind: 'number', path: ['usedInCount'] },
  changed: { kind: 'text', path: ['changed'] },
  changedBy: { kind: 'text', path: ['changedBy'] },
} satisfies Record<string, FieldSpec>;

export type ContractualRegisterField = keyof typeof contractualRegisterFields;
