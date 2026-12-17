import { useEffect, useState, useCallback, useMemo } from 'react';
import { graphqlErrMsg } from '../../graphqlErrMsg.ts';
import { useConfig } from '../../../contexts/configContext.ts';
import {
  VEHICLE_TYPE_KIND,
  type VehicleType,
  type VehicleTypeContext,
  type VehicleTypeKind,
} from '../types/vehicleTypeTypes.ts';
import { fetchVehicleTypes } from '../api/fetchVehicleTypes.ts';
import { compareVehicleTypes } from '../utils/vehicleTypeSortValue.ts';
import { useAuth } from '../../../auth/authUtils.ts';
import { useOrganisationsContext } from '../../../contexts/useOrganisationsContext.ts';

interface Result {
  data: VehicleType[];
  error: string | null;
}

/** The org's vehicle types of one kind — PHYSICAL by default (the vehicle form's type picker). */
export function useVehicleTypes(kind: VehicleTypeKind = VEHICLE_TYPE_KIND) {
  // What was read, by the organisation and kind it was read for: another organisation's types are
  // never shown, and a late response lands in its own entry instead of overwriting the current one.
  const [results, setResults] = useState<Record<string, Result>>({});

  const { applicationBaseUrl } = useConfig();
  const { getAccessToken } = useAuth();
  const { currentOrganisation } = useOrganisationsContext();
  const orgId = currentOrganisation?.id;
  const key = `${orgId}|${kind}`;

  // This doFetch shape (gate → fetch chain → setLoading) is still duplicated
  // in `useDeckPlans` and `useVehicles`; the error translation it used to
  // inline now lives in `graphqlErrMsg`. Remaining lift tracked in hathor#119.
  const doFetch = useCallback(async () => {
    if (!applicationBaseUrl || !orgId) return;
    const token = await getAccessToken();
    // Return the chain so callers (`refetch` as `onSaved`) can await a fully
    // applied refresh — the post-save re-baseline depends on `setData` having
    // run before the success signal fires.
    return fetchVehicleTypes(applicationBaseUrl, orgId, token, kind)
      .then((ctx: VehicleTypeContext) => {
        setResults(r => ({ ...r, [key]: { data: ctx.vehicleTypes, error: null } }));
      })
      .catch((err: unknown) => {
        const error = graphqlErrMsg(err);
        setResults(r => ({ ...r, [key]: { data: r[key]?.data ?? [], error } }));
        // Re-throw so `refetch()` honestly rejects on failure (e.g. a failed
        // post-save refresh) instead of resolving and masking the error.
        throw err;
      });
  }, [applicationBaseUrl, getAccessToken, orgId, kind, key]);

  // Refetch when applicationBaseUrl or the org changes. Fire-and-forget: the error is already in state, so swallow the
  // rejection here (only awaiting callers like the post-save refresh care).
  useEffect(() => {
    void doFetch().catch(() => {});
  }, [doFetch]);

  // By name, empty names last: the collection's unsorted order (#291 counts its pages in it).
  const result = results[key];
  const sorted = useMemo(
    () => [...(result?.data ?? [])].sort(compareVehicleTypes('name', 'asc')),
    [result]
  );

  return { allData: sorted, error: result?.error ?? null, loading: !result, refetch: doFetch };
}
