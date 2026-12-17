/**
 * The register's Flåter row: a fleet with the organisation names read out and the fleet on the
 * other side of its contract number found. Derived from the `Fleet` the fleets query returns.
 */
import type { FieldSpec } from '../../../../components/collection/index.ts';
import type { VehicleTypeKind } from '../../../vehicle-types/types/vehicleTypeTypes.ts';
import type { Fleet } from '../../types/fleet.ts';

export interface FleetRegisterRow {
  id: string;
  name: string;
  kind: VehicleTypeKind;
  contractNumber: string;
  /** The operating organisation's name, or its ref; empty when the fleet has none. */
  organisation: string;
  /** The owning organisation's name, or its ref. */
  owner: string;
  /** Vehicles in a physical fleet; contractual vehicle types in a contract fleet. */
  count: number;
  /** The fleet of the other kind with the same contract number, if there is one. */
  link?: { id: string; name: string; kind: VehicleTypeKind; owner: string };
  /** What "Koblet til" shows, so it sorts and searches by that. */
  linkText: string;
  changed: string;
  sharedWithAll: boolean;
  sharedWith: string[];
  memberIds: string[];
  transportTypes: Fleet['transportTypes'];
}

const nameOf = (f: { id: string; name?: { value: string } }) => f.name?.value || f.id;

/**
 * The fleets as register rows. The link between an operator's fleet and a contract fleet is a
 * convention, not a Sobek relation: the two share a contract number.
 *
 * @param {readonly Fleet[]} fleets every fleet the organisation can see, both kinds
 * @param {(ref: string) => string} orgName an organisation's name from its ref
 * @returns {FleetRegisterRow[]} one row per fleet
 */
export function toFleetRows(
  fleets: readonly Fleet[],
  orgName: (ref: string) => string
): FleetRegisterRow[] {
  return fleets.map(f => {
    const other = f.contractNumber
      ? fleets.find(
          o => o.fleetKind !== f.fleetKind && o.contractNumber === f.contractNumber && o.id !== f.id
        )
      : undefined;
    const link = other && {
      id: other.id,
      name: nameOf(other),
      kind: other.fleetKind,
      owner: orgName(other.dataOwnerRef),
    };
    return {
      id: f.id,
      name: nameOf(f),
      kind: f.fleetKind,
      contractNumber: f.contractNumber ?? '',
      organisation: f.transportOrganisationRef ? orgName(f.transportOrganisationRef) : '',
      owner: orgName(f.dataOwnerRef),
      count: f.fleetKind === 'PHYSICAL' ? f.memberIds.length : f.transportTypes.length,
      link,
      linkText: link?.name ?? '',
      changed: f.changed?.slice(0, 10) ?? '',
      sharedWithAll: f.sharedWithAll,
      sharedWith: f.sharedWith,
      memberIds: f.memberIds,
      transportTypes: f.transportTypes,
    };
  });
}

/** Field mapping of the Flåter collection: sort, filter and search read these. */
export const fleetRegisterFields = {
  name: { kind: 'text', path: ['name'] },
  kind: { kind: 'text', path: ['kind'] },
  contractNumber: { kind: 'text', path: ['contractNumber'] },
  organisation: { kind: 'text', path: ['organisation'] },
  count: { kind: 'number', path: ['count'] },
  link: { kind: 'text', path: ['linkText'] },
} satisfies Record<string, FieldSpec>;

export type FleetRegisterField = keyof typeof fleetRegisterFields;
