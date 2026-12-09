// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VehicleType, VehicleTypeContext } from '../types/vehicleTypeTypes.ts';
import { useVehicleTypes } from './useVehicleTypes.ts';

const org = vi.hoisted(() => ({ id: 'ORG:1' }));
const fetchVehicleTypes = vi.hoisted(() => vi.fn());

vi.mock('../api/fetchVehicleTypes.ts', () => ({ fetchVehicleTypes }));
const config = vi.hoisted(() => ({ applicationBaseUrl: 'http://x' }));
vi.mock('../../../contexts/configContext.ts', () => ({ useConfig: () => config }));
// Stable across renders, as the real ones are: a new function each render would refetch each render.
const auth = vi.hoisted(() => ({ getAccessToken: () => Promise.resolve('token') }));
vi.mock('../../../auth/authUtils.ts', () => ({ useAuth: () => auth }));
vi.mock('../../../contexts/useOrganisationsContext.ts', () => ({
  useOrganisationsContext: () => ({ currentOrganisation: { id: org.id } }),
}));

const type = (id: string) => ({ id, name: { value: id } }) as unknown as VehicleType;
const context = (...ids: string[]) =>
  ({ vehicleTypes: ids.map(type) }) as unknown as VehicleTypeContext;
/** A request the test settles by hand. */
const deferred = () => {
  let resolve!: (c: VehicleTypeContext) => void;
  const promise = new Promise<VehicleTypeContext>(r => (resolve = r));
  return { promise, resolve };
};

describe('useVehicleTypes across an organisation switch', () => {
  beforeEach(() => {
    org.id = 'ORG:1';
    fetchVehicleTypes.mockReset();
  });

  it("does not show the previous organisation's types while the new ones load", async () => {
    const second = deferred();
    fetchVehicleTypes.mockResolvedValueOnce(context('A')).mockReturnValueOnce(second.promise);
    const { result, rerender } = renderHook(() => useVehicleTypes('CONTRACTUAL'));
    await waitFor(() => expect(result.current.allData.map(t => t.id)).toEqual(['A']));

    org.id = 'ORG:2';
    rerender();
    expect(result.current.allData).toEqual([]);
    expect(result.current.loading).toBe(true);

    await act(async () => second.resolve(context('B')));
    await waitFor(() => expect(result.current.allData.map(t => t.id)).toEqual(['B']));
    expect(result.current.loading).toBe(false);
  });

  it('ignores an older response that resolves after the newer one', async () => {
    const first = deferred();
    const second = deferred();
    fetchVehicleTypes.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const { result, rerender } = renderHook(() => useVehicleTypes('CONTRACTUAL'));
    await waitFor(() => expect(fetchVehicleTypes).toHaveBeenCalledTimes(1));

    org.id = 'ORG:2';
    rerender();
    await waitFor(() => expect(fetchVehicleTypes).toHaveBeenCalledTimes(2));

    await act(async () => second.resolve(context('B')));
    await act(async () => first.resolve(context('A')));
    expect(result.current.allData.map(t => t.id)).toEqual(['B']);
    expect(result.current.loading).toBe(false);
  });
});
