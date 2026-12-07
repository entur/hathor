import { UNKNOWN_TRANSPORT_MODE, type TransportMode } from '../../netex/transportMode.ts';
import type { MultilingualString } from '../../netex/multilingualString.ts';
import type { VehicleTypeKind } from '../../vehicle-types/types/vehicleTypeTypes.ts';

/**
 * Vehicle object — GQL-shaped to mirror the shape of the `vehicles(...)` GraphQL query response.
 * The `id` field is seeded from the NeTEx `netexId` because the UI relies on every object having an ID property
 *
 */
/** A fleet a vehicle is a member of, as Sobek's `Vehicle.fleets` lists it. */
export interface VehicleFleet {
  id: string;
  name?: MultilingualString;
  fleetKind: VehicleTypeKind;
  contractNumber?: string;
}

export interface Vehicle {
  id: string;
  version?: number;
  /** The owning organisation's ref. */
  dataOwnerRef?: string;
  /** Last changed, ISO date-time. */
  changed?: string;
  /** The fleets in use now that the vehicle is a member of. */
  fleets?: VehicleFleet[];
  name?: MultilingualString;
  registrationNumber?: string;
  operationalNumber?: string;
  chassisNumber?: string;
  registrationDate?: string;
  buildDate?: string;
  description?: MultilingualString;
  transportType?: Partial<{
    id?: string;
    version?: number;
    name?: MultilingualString;
    transportMode?: TransportMode;
  }>;
}

export type VehicleColumnKey =
  | 'name'
  | 'id'
  | 'registrationNumber'
  | 'operationalNumber'
  | 'transportTypeName'
  | 'transportTypeMode';

/** Resolve the row's transport mode, collapsing missing `transportType` to `'unknown'`. */
export const vehicleMode = (v: Vehicle): TransportMode =>
  v.transportType?.transportMode ?? UNKNOWN_TRANSPORT_MODE;

/**
 * The mode a vehicle is drawn in: its type's, looked up in the org's list (a picked type on
 * a create carries none of its own), else the one embedded in the vehicle (#285).
 *
 * @param {Vehicle} v the vehicle
 * @param {{ transportMode?: TransportMode }} [type] its type from the org's list, if found
 * @returns {TransportMode | undefined} the mode to draw; none draws the standard bus
 */
export const vehiclePictureMode = (
  v: Vehicle,
  type?: { transportMode?: TransportMode }
): TransportMode | undefined => type?.transportMode ?? v.transportType?.transportMode;

/** The vehicle editor's form value. */
export interface VehicleEditFormValue {
  vehicle: Vehicle;
}
