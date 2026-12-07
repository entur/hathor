import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchFleets } from './fetchFleets.ts';
import { fetchFleetsRequest } from '../../../graphql/vehicles/queries/fetchFleets.ts';

vi.mock('../../../graphql/vehicles/queries/fetchFleets.ts', () => ({
  fetchFleetsRequest: vi.fn(),
}));

const mockedRequest = vi.mocked(fetchFleetsRequest);

const mkPage = (content: Array<Record<string, unknown>>, totalElements = content.length) =>
  ({ fleets: { content, totalElements, page: 0, size: content.length } }) as Awaited<
    ReturnType<typeof fetchFleetsRequest>
  >;

describe('fetchFleets', () => {
  beforeEach(() => mockedRequest.mockReset());
  afterEach(() => vi.restoreAllMocks());

  it('asks for the organisation’s fleets of both kinds', async () => {
    mockedRequest.mockResolvedValue(mkPage([]));
    await fetchFleets('http://x', 'NOG:Authority:1', null);
    expect(mockedRequest).toHaveBeenCalledWith('http://x', null, {
      size: 10000,
      filter: { dataOwnerRef: 'NOG:Authority:1' },
    });
  });

  it('projects a physical fleet: members by id, null fields dropped', async () => {
    mockedRequest.mockResolvedValue(
      mkPage([
        {
          netexId: 'NMR:Fleet:1',
          version: '3',
          dataOwnerRef: 'NOG:Authority:1',
          fleetKind: 'PHYSICAL',
          name: { value: 'Kristiansand bybuss' },
          contractNumber: 'AVT-2025-114',
          transportOrganisationRef: null,
          sharedWithAll: false,
          sharedWith: ['NOG:Authority:2'],
          members: [{ netexId: 'NMR:Vehicle:1' }, { netexId: 'NMR:Vehicle:2' }],
          transportTypes: [
            {
              netexId: 'NMR:VehicleType:2',
              name: { value: 'Volvo 8900 LE' },
              transportMode: 'BUS',
            },
          ],
          changed: '2026-11-09T10:15:00',
        },
      ])
    );
    expect(await fetchFleets('http://x', 'NOG:Authority:1', null)).toEqual([
      {
        id: 'NMR:Fleet:1',
        version: '3',
        dataOwnerRef: 'NOG:Authority:1',
        fleetKind: 'PHYSICAL',
        name: { value: 'Kristiansand bybuss' },
        contractNumber: 'AVT-2025-114',
        transportOrganisationRef: undefined,
        sharedWithAll: false,
        sharedWith: ['NOG:Authority:2'],
        memberIds: ['NMR:Vehicle:1', 'NMR:Vehicle:2'],
        transportTypes: [
          { id: 'NMR:VehicleType:2', name: { value: 'Volvo 8900 LE' }, transportMode: 'BUS' },
        ],
        changed: '2026-11-09T10:15:00',
      },
    ]);
  });

  it('warns when the server holds more fleets than it returned', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockedRequest.mockResolvedValue(mkPage([], 3));
    await fetchFleets('http://x', 'NOG:Authority:1', null);
    expect(warn).toHaveBeenCalledOnce();
  });
});
