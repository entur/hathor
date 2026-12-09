import { describe, expect, it } from 'vitest';
import { returnState, returnTarget } from './returnTo.ts';

describe('returnState', () => {
  it('carries the path and the query the link is on', () => {
    expect(returnState({ pathname: '/vehicles', search: '?fleet=A&id=NMR:Vehicle:1' })).toEqual({
      returnTo: '/vehicles?fleet=A&id=NMR:Vehicle:1',
    });
  });
});

describe('returnTarget', () => {
  it('goes back to the address the link carried, filters and all', () => {
    expect(returnTarget({ returnTo: '/vehicles?fleet=A' }, '/vehicles')).toBe('/vehicles?fleet=A');
  });

  it('falls back to the list route with no state (a bookmark or a reload)', () => {
    expect(returnTarget(null, '/vehicles')).toBe('/vehicles');
    expect(returnTarget({ created: true }, '/vehicles')).toBe('/vehicles');
  });

  it('only goes to a path inside the app', () => {
    expect(returnTarget({ returnTo: 'https://example.com/' }, '/vehicles')).toBe('/vehicles');
    expect(returnTarget({ returnTo: '//example.com/' }, '/vehicles')).toBe('/vehicles');
    expect(returnTarget({ returnTo: 42 }, '/vehicles')).toBe('/vehicles');
  });
});
