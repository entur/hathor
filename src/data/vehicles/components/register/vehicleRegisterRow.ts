/**
 * The register's Kjøretøy row: a vehicle with its model and fleets folded in (vehicle type,
 * model and vehicle read as one row in the register). Derived from the `Vehicle` the vehicles
 * query returns; nothing here is fetched separately.
 */
import type { FieldSpec } from '../../../../components/collection/index.ts';
import { TRANSPORT_MODES, UNKNOWN_TRANSPORT_MODE } from '../../../netex/transportMode.ts';
import type { TransportMode } from '../../../netex/transportMode.ts';
import type { Vehicle, VehicleFleet } from '../../types/vehicle.ts';

/** What the register shows for a value a vehicle does not have. */
export const NO_VALUE = '–';

/** A fleet's name, or its id when it has none. */
export const fleetName = (f: { id: string; name?: { value: string } }) => f.name?.value || f.id;

export interface VehicleRegisterRow {
  /** The vehicle's NeTEx id: the row's identity, also shown whole in the NMR-ID column. */
  id: string;
  registrationNumber: string;
  operationalNumber: string;
  /** The vehicle type's name and id: what the vehicles of one model share. */
  modelName: string;
  modelId: string;
  transportMode: TransportMode;
  /** The owning organisation's name, or its ref when the name is not known. */
  owner: string;
  fleets: VehicleFleet[];
  /** The fleet names, so search and the filter read them. */
  fleetList: string[];
  chassisNumber: string;
  /** ISO dates; empty when the vehicle has none. */
  buildDate: string;
  registrationDate: string;
  changed: string;
  description: string;
}

/**
 * A vehicle as a register row.
 *
 * @param {Vehicle} v the vehicle, as the vehicles query returns it
 * @param {(ref: string) => string} ownerName the owner's name from its organisation ref
 * @returns {VehicleRegisterRow} the row
 */
export const toRegisterRow = (
  v: Vehicle,
  ownerName: (ref: string) => string
): VehicleRegisterRow => {
  const fleets = v.fleets ?? [];
  return {
    id: v.id,
    registrationNumber: v.registrationNumber ?? '',
    operationalNumber: v.operationalNumber ?? '',
    modelName: v.transportType?.name?.value ?? '',
    modelId: v.transportType?.id ?? '',
    transportMode: v.transportType?.transportMode ?? UNKNOWN_TRANSPORT_MODE,
    owner: v.dataOwnerRef ? ownerName(v.dataOwnerRef) : '',
    fleets,
    fleetList: fleets.map(fleetName),
    chassisNumber: v.chassisNumber ?? '',
    buildDate: v.buildDate ?? '',
    registrationDate: v.registrationDate ?? '',
    // Sobek's date-time: the register shows the day.
    changed: v.changed?.slice(0, 10) ?? '',
    description: v.description?.value ?? '',
  };
};

/**
 * An ISO date (or the date part of a date-time) as the language writes it: 09.11.2026 in
 * Norwegian. Read as a calendar day, not an instant, so no time zone moves it.
 *
 * @param {string} iso the date, `YYYY-MM-DD…`, or empty
 * @param {string} language the i18n language
 * @returns {string} the date, or {@link NO_VALUE} when there is none
 */
export const formatDay = (iso: string, language: string): string => {
  const day = /^\d{4}-\d{2}-\d{2}/.exec(iso)?.[0];
  if (!day) return NO_VALUE;
  return new Intl.DateTimeFormat(language, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
};

/** Field mapping of the register's collection: sort, filter and search read these. */
export const vehicleRegisterFields = {
  id: { kind: 'text', path: ['id'] },
  registrationNumber: { kind: 'text', path: ['registrationNumber'] },
  operationalNumber: { kind: 'text', path: ['operationalNumber'] },
  model: { kind: 'text', path: ['modelName'] },
  modelId: { kind: 'text', path: ['modelId'] },
  transportMode: { kind: 'enum', path: ['transportMode'], options: TRANSPORT_MODES },
  owner: { kind: 'text', path: ['owner'] },
  fleetList: { kind: 'enumMulti', path: ['fleetList'] },
  changed: { kind: 'date', path: ['changed'] },
  chassisNumber: { kind: 'text', path: ['chassisNumber'] },
  buildDate: { kind: 'date', path: ['buildDate'] },
  registrationDate: { kind: 'date', path: ['registrationDate'] },
} satisfies Record<string, FieldSpec>;

export type VehicleRegisterField = keyof typeof vehicleRegisterFields;
