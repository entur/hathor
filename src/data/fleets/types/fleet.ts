import type { MultilingualString } from '../../netex/multilingualString.ts';
import type { TransportMode } from '../../netex/transportMode.ts';
import type { VehicleTypeKind } from '../../vehicle-types/types/vehicleTypeTypes.ts';

/**
 * A fleet — a group of vehicles managed together (Sobek `Fleet`). `id` is the NeTEx id, as on
 * every list object. A PHYSICAL fleet holds vehicles; a CONTRACTUAL one holds no vehicles, only
 * the contractual vehicle types it asks for (`transportTypes`).
 */
export interface Fleet {
  id: string;
  version?: string;
  dataOwnerRef: string;
  fleetKind: VehicleTypeKind;
  name?: MultilingualString;
  contractNumber?: string;
  /** The operating organisation, by its id in the organisation registry. */
  transportOrganisationRef?: string;
  sharedWithAll: boolean;
  /** The organisations it is shared with, besides its owner. */
  sharedWith: string[];
  /** The vehicles in it, by NeTEx id. */
  memberIds: string[];
  transportTypes: { id: string; name?: MultilingualString; transportMode?: TransportMode }[];
  /** Last changed, ISO date-time. */
  changed?: string;
}
