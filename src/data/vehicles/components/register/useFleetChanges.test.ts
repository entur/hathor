// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import i18n from 'i18next';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import { useFleetChanges } from './useFleetChanges.ts';
import type { VehicleRegisterRow } from './vehicleRegisterRow.ts';

vi.mock('../../../../auth/authUtils.ts', () => ({
  useAuth: () => ({ getAccessToken: () => Promise.resolve('token') }),
}));
vi.mock('../../../../contexts/configContext.ts', () => ({
  useConfig: () => ({ applicationBaseUrl: 'http://sobek' }),
}));
const changeFleets = vi.fn();
vi.mock('../../../fleets/api/changeFleet.ts', () => ({
  changeFleets: (...args: unknown[]) => changeFleets(...args),
}));

const vehicle = {
  id: 'NMR:Vehicle:1',
  registrationNumber: 'EB 1',
  fleets: [],
} as unknown as VehicleRegisterRow;
const fleet = { id: 'NMR:Fleet:1', name: { value: 'Bybuss' } } as unknown as Fleet;

const run = async (refetch: () => Promise<unknown>) => {
  const { result } = renderHook(() => useFleetChanges({ rows: [vehicle], refetch }));
  await act(() => result.current.change('add', [vehicle], [fleet], 'panel'));
  return result.current.status;
};

describe('useFleetChanges after a change went through', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
    changeFleets.mockReset();
    changeFleets.mockImplementation(async (_mode, steps) => ({ done: steps }));
  });

  it('announces a refreshed success with Undo', async () => {
    const status = await run(() => Promise.resolve());
    expect(status?.text).toBe('EB 1 added to Bybuss.');
    expect(status?.undo).toBeTypeOf('function');
  });

  it('says the table may be out of date when the lists cannot be read again', async () => {
    const status = await run(() => Promise.reject(new Error('network down')));
    expect(status?.text).toContain('EB 1 added to Bybuss.');
    expect(status?.text).toContain('could not be read again');
    expect(status?.text).toContain('network down');
    // The change itself went through, so it can still be undone.
    expect(status?.undo).toBeTypeOf('function');
  });
});
