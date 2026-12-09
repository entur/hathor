import { useCallback, useEffect, useMemo, useState } from 'react';
import { useConfig } from '../../../contexts/configContext.ts';
import { useAuth } from '../../../auth/authUtils.ts';
import { useOrganisationsContext } from '../../../contexts/useOrganisationsContext.ts';
import { graphqlErrMsg } from '../../graphqlErrMsg.ts';
import { fetchFleets } from '../api/fetchFleets.ts';
import type { Fleet } from '../types/fleet.ts';
import type { VehicleTypeKind } from '../../vehicle-types/types/vehicleTypeTypes.ts';

/** What one fetch ended with, tagged with the request it answers. */
interface Settled {
  key: string;
  data?: Fleet[];
  error?: string;
}

/**
 * The org's fleets: one fetch of the full set, both kinds, sorted by name; `kind` narrows the
 * result in the browser (Flåter: PHYSICAL, Kontraktsflåter: CONTRACTUAL). Refetches when the
 * base URL or the organisation changes. `loading` is derived — a result for another
 * organisation does not count — so the effect never sets state before its first `await`.
 *
 * @param {VehicleTypeKind} [kind] only fleets of this kind; both when left out
 * @returns {{ allData: Fleet[], error: string | null, loading: boolean, refetch: () => Promise<void> }}
 *   the fleets, the error text, the loading flag and a refetch that rejects on failure
 */
export function useFleets(kind?: VehicleTypeKind) {
  const { applicationBaseUrl } = useConfig();
  const { getAccessToken } = useAuth();
  const { currentOrganisation } = useOrganisationsContext();
  const orgId = currentOrganisation?.id;
  const key = `${applicationBaseUrl}|${orgId}`;
  const enabled = Boolean(applicationBaseUrl && orgId);
  const [settled, setSettled] = useState<Settled | null>(null);

  // One request, as a promise chain: state is set only in its callbacks, never in the
  // synchronous part, so an effect can start it. A failure rejects, for an awaiting caller.
  const load = useCallback(
    () =>
      getAccessToken()
        .then(token => fetchFleets(applicationBaseUrl ?? '', orgId ?? '', token))
        .then(
          data => setSettled({ key, data }),
          (err: unknown) => {
            setSettled({ key, error: graphqlErrMsg(err) });
            throw err;
          }
        ),
    [applicationBaseUrl, orgId, key, getAccessToken]
  );
  const refetch = useCallback(() => (enabled ? load() : Promise.resolve()), [enabled, load]);

  useEffect(() => {
    if (enabled) load().catch(() => {}); // surfaced through `error`
  }, [enabled, load]);

  const current = settled?.key === key ? settled : null;
  const allData = useMemo(
    () =>
      [...(current?.data ?? [])]
        .filter(f => !kind || f.fleetKind === kind)
        .sort((a, b) => (a.name?.value ?? '').localeCompare(b.name?.value ?? '', 'nb')),
    [current?.data, kind]
  );

  return { allData, error: current?.error ?? null, loading: enabled && !current, refetch };
}
