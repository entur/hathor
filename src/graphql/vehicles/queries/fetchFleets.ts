import { request, gql } from 'graphql-request';
import { authHeader, type AccessToken } from '../../../auth';
import type { MultilingualString } from '../../../data/netex/multilingualString.ts';
import type { TransportMode } from '../../../data/netex/transportMode.ts';
import type { VehicleTypeKind } from '../../../data/vehicle-types/types/vehicleTypeTypes.ts';

const fleetsDocument = gql`
  query Fleets($page: Int, $size: Int, $filter: FleetFilter) {
    fleets(page: $page, size: $size, filter: $filter) {
      content {
        netexId
        version
        dataOwnerRef
        fleetKind
        name {
          value
        }
        contractNumber
        transportOrganisationRef
        sharedWithAll
        sharedWith
        members {
          netexId
        }
        transportTypes {
          netexId
          name {
            value
          }
          transportMode
        }
        changed
      }
      totalElements
      page
      size
    }
  }
`;

/** Sobek `FleetFilter` — the `fleets(filter:)` argument. */
export type FleetFilter = {
  netexIds?: string[];
  name?: string;
  /** Only fleets of this kind; both kinds when left out. */
  fleetKind?: VehicleTypeKind;
  dataOwnerRef: string;
};

/** Variables of the `Fleets` query. */
export type FleetsQueryVariables = { page?: number; size?: number; filter?: FleetFilter };

/** Result of the `Fleets` query: one page of fleets, as selected above. */
export type FleetsQuery = {
  fleets: {
    content: {
      netexId: string;
      version?: string | null;
      dataOwnerRef: string;
      fleetKind: VehicleTypeKind;
      name?: MultilingualString | null;
      contractNumber?: string | null;
      transportOrganisationRef?: string | null;
      sharedWithAll: boolean;
      sharedWith: string[];
      members: { netexId: string }[];
      transportTypes: {
        netexId: string;
        name?: MultilingualString | null;
        transportMode?: TransportMode | null;
      }[];
      changed?: string | null;
    }[];
    totalElements: number;
    page: number;
    size: number;
  };
};

export const fetchFleetsRequest = (
  applicationBaseUrl: string,
  token: AccessToken,
  variables?: FleetsQueryVariables
) => request<FleetsQuery>(applicationBaseUrl, fleetsDocument, variables, authHeader(token));
