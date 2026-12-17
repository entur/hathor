/**
 * Where a form page's Back goes when the list it was opened from keeps state in its address
 * (the register's filters, view and open row). The link into the form page carries that address
 * in its router state; Back, and a create's redirect to its new id, hand it on.
 */

/** Router state a link into a form page carries. */
export interface ReturnState {
  /** The address, path and query, the reader came from. */
  returnTo?: string;
}

/**
 * The state for a link into a form page, from the page the link is on.
 *
 * @param {{ pathname: string; search: string }} location the page the link is on
 * @returns {ReturnState} the state to put on the link
 */
export const returnState = (location: { pathname: string; search: string }): ReturnState => ({
  returnTo: `${location.pathname}${location.search}`,
});

/**
 * Where Back goes: the address the reader came from, if the link carried one and it is a path
 * inside the app; the list's own route otherwise (a bookmark, a reload with no state).
 *
 * @param {unknown} state the router state of the form page
 * @param {string} fallback the list's route
 * @returns {string} the address to go back to
 */
export const returnTarget = (state: unknown, fallback: string): string => {
  const to = (state as ReturnState | null)?.returnTo;
  return typeof to === 'string' && to.startsWith('/') && !to.startsWith('//') ? to : fallback;
};
