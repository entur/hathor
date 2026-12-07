/**
 * The register's addresses: which view, which row's panel is open, and which filters are on.
 * All in the query string, so a link shares the same view, panel and filters, and Back steps
 * between them.
 */

export type RegisterView = 'vehicles' | 'fleets';
export const VIEW_PARAM = 'view';
/** The open row: a shared link opens the same panel, Back closes it. */
export const ID_PARAM = 'id';

export const isRegisterView = (v: string | null): v is RegisterView => v === 'fleets';

/**
 * A register address, from nothing: the view (Kjøretøy needs no parameter), the open row and
 * filters by key, as the view's filter chips name them.
 *
 * @param {RegisterView} view the view
 * @param {{ id?: string; filters?: Record<string, string> }} [to] the open row and the filters
 * @returns {string} the query string, with its "?"
 */
export const registerHref = (
  view: RegisterView,
  to: { id?: string; filters?: Record<string, string> } = {}
) => {
  const p = new URLSearchParams();
  if (view !== 'vehicles') p.set(VIEW_PARAM, view);
  if (to.id) p.set(ID_PARAM, to.id);
  for (const [key, value] of Object.entries(to.filters ?? {})) p.append(key, value);
  return `?${p}`;
};
