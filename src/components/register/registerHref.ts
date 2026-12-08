/**
 * The register's addresses: which view, which row's panel is open, and which filters are on.
 * All in the query string, so a link shares the same view, panel and filters, and Back steps
 * between them.
 */

export type RegisterView = 'vehicles' | 'fleets';
/** The open row: a shared link opens the same panel, Back closes it. */
export const ID_PARAM = 'id';

/** Each view is a page of its own: `/vehicles` and `/fleets`. */
export const REGISTER_PATHS: Record<RegisterView, string> = {
  vehicles: '/vehicles',
  fleets: '/fleets',
};

/** The view an address shows. */
export const viewOfPath = (pathname: string): RegisterView =>
  pathname === REGISTER_PATHS.fleets ? 'fleets' : 'vehicles';

/**
 * A register address, from nothing: the view's path, the open row and filters by key, as the
 * view's filter chips name them.
 *
 * @param {RegisterView} view the view
 * @param {{ id?: string; filters?: Record<string, string> }} [to] the open row and the filters
 * @returns {string} the path, with its query string
 */
export const registerHref = (
  view: RegisterView,
  to: { id?: string; filters?: Record<string, string> } = {}
) => {
  const p = new URLSearchParams();
  if (to.id) p.set(ID_PARAM, to.id);
  for (const [key, value] of Object.entries(to.filters ?? {})) p.append(key, value);
  const query = p.toString();
  return query ? `${REGISTER_PATHS[view]}?${query}` : REGISTER_PATHS[view];
};
