import {
  fetchFleetsRequest,
  type FleetsQuery,
} from '../../../graphql/vehicles/queries/fetchFleets.ts';
import { FETCH_ALL_SIZE } from '../../../graphql/paginationTypes.ts';
import type { AccessToken } from '../../../auth';
import type { Fleet } from '../types/fleet.ts';

type FleetRow = FleetsQuery['fleets']['content'][number];

const projectFleet = (f: FleetRow): Fleet => ({
  id: f.netexId,
  version: f.version ?? undefined,
  dataOwnerRef: f.dataOwnerRef,
  fleetKind: f.fleetKind,
  name: f.name ?? undefined,
  contractNumber: f.contractNumber ?? undefined,
  transportOrganisationRef: f.transportOrganisationRef ?? undefined,
  sharedWithAll: f.sharedWithAll,
  sharedWith: f.sharedWith ?? [],
  memberIds: (f.members ?? []).map(m => m.netexId),
  transportTypes: (f.transportTypes ?? []).map(t => ({
    id: t.netexId,
    name: t.name ?? undefined,
    transportMode: t.transportMode ?? undefined,
  })),
  changed: f.changed ?? undefined,
});

/**
 * Fetch the organisation's fleets from Sobek's `fleets(...)` query and project each into the
 * row shape the register uses. Warns once when the response is truncated past `FETCH_ALL_SIZE`.
 *
 * @param applicationBaseUrl Sobek base URL.
 * @param dataOwnerRef Current organisation ref.
 * @param token OIDC access token (bearer).
 * @returns Every fleet of the organisation, both kinds.
 */
export async function fetchFleets(
  applicationBaseUrl: string,
  dataOwnerRef: string,
  token: AccessToken
): Promise<Fleet[]> {
  const raw = await fetchFleetsRequest(applicationBaseUrl, token, {
    size: FETCH_ALL_SIZE,
    filter: { dataOwnerRef },
  });
  const { content, totalElements } = raw.fleets;
  if (content.length < totalElements) {
    console.warn(
      `fetchFleets: server reports ${totalElements} fleets but only ${content.length} returned — list is truncated. Bump FETCH_ALL_SIZE or move to server-side paging.`
    );
  }
  return content.map(projectFleet);
}
