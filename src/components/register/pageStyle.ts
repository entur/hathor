/** The register page's frame, shared by the prototype and the app: the sketch's look over
 *  hathor's components, the page width, and the room the details panel needs beside the list. */
import { P } from './registerStyle.ts';
import { PANEL_PX } from './panelStyle.ts';

/**
 * The page's width in every view (the sketches' 1344 px card): the same frame whichever view
 * or columns are shown, so nothing moves sideways on a switch (Nielsen #4). The columns share
 * it in the sketch's proportions; more than fit, and the table scrolls inside its card.
 */
export const PAGE_PX = 1344;

// The sketch's look over hathor's components, for this page only.
export const PAGE_SX = {
  color: P.text,
  // CollectionShell's column: 20 px from the title block to the segmented control.
  '& > div': { gap: '20px' },
  // The title row: the title and its subtitle first, the actions under them when the two do
  // not fit side by side (a phone), instead of squeezing the title. CollectionShell's own row,
  // reached from here so the shared shell is unchanged.
  '& div:has(> div > h1)': { flexWrap: 'wrap', rowGap: '16px' },
  '& div:has(> h1)': { flex: '1 1 260px' },
  '& h1': { fontSize: 28, lineHeight: '41px', fontWeight: 600, color: P.text },
  '& [data-testid="collection-subtitle"]': {
    color: P.textSubdued,
    fontSize: 14,
    fontWeight: 400,
    lineHeight: '20px',
    mt: '4px',
  },
  '& .MuiButton-root': { px: '18px' },
  // The sketch's secondary buttons are white on the tinted page, not see-through.
  '& .MuiButton-outlined': { bgcolor: P.surface },
  '& .MuiDataGrid-root': {
    bgcolor: P.surface,
    border: `1px solid ${P.borderLight}`,
    borderRadius: `${P.controlRadius}px`,
    color: P.text,
    fontSize: 14,
    '--DataGrid-rowBorderColor': P.border,
    // The grid paints its header from this variable, so a plain background rule loses.
    '--DataGrid-t-header-background-base': P.muted,
  },
  // The grid's own rule outranks a plain one: the sketch has no separators at all.
  '& .MuiDataGrid-columnSeparator': { display: 'none !important' },
  '& .MuiDataGrid-columnHeaderTitle': { color: P.textSubdued, fontWeight: 500 },
  // Through the grid root: the grid's own padding rule outranks a plain one.
  // Not the empty filler cell after the last column: padded, it made the row 24 px wider than
  // its card, which then scrolled sideways.
  '& .MuiDataGrid-root .MuiDataGrid-cell:not(.MuiDataGrid-cellEmpty), & .MuiDataGrid-root .MuiDataGrid-columnHeader':
    { px: '12px' },
  // The checkbox column (48 px) has no padding, its box centred, so the header's box lines up
  // with the rows' and is not cut off at the right edge.
  '& .MuiDataGrid-root .MuiDataGrid-columnHeaderCheckbox, & .MuiDataGrid-root .MuiDataGrid-cellCheckbox':
    { px: 0, justifyContent: 'center' },
  // The sketch's checkbox: a 20 px box, 2 px kant-sterk border, ticked in primær.
  '& .MuiDataGrid-root .MuiCheckbox-root': {
    color: P.borderStrong,
    '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: P.text },
    '& svg': { fontSize: 20 },
  },
} as const;

/** The page alone: PAGE_PX wide, centred on the screen. The left margin puts the page's middle
 *  at the screen's middle and is never below 0; a fixed margin (not auto) keeps it filling
 *  the room up to PAGE_PX on a narrower screen. */
export const PAGE_FRAME_SX = [
  PAGE_SX,
  {
    flex: 1,
    minWidth: 0,
    maxWidth: PAGE_PX,
    ml: `max(0px, calc((100vw - ${PAGE_PX}px) / 2 - var(--page-inline-pad, 0px)))`,
  },
];

/** The page at the whole width the shell gives it, as the other lists: no cap, no centring.
 *  The app's register uses this; the prototype keeps the sketch's PAGE_FRAME_SX. */
export const PAGE_FULL_SX = [PAGE_SX, { flex: 1, minWidth: 0 }];

/** Narrower than the panel plus this, and the panel takes the list's place (WCAG 1.4.10). */
export const MIN_LIST_PX = 600;
/** Side by side when the room holds the panel and a usable list. */
export const fitsSideBySide = (px: number) => px >= PANEL_PX + MIN_LIST_PX;
export const setParam = (prev: URLSearchParams, key: string, value: string | null) => {
  const p = new URLSearchParams(prev);
  if (value === null) p.delete(key);
  else p.set(key, value);
  return p;
};

/** The view switch over the table: a segmented control of links, one per view. */
export const SEGMENT_SX = {
  // Wraps on a narrow screen, so no view hides past the edge (WCAG 1.4.10).
  flexWrap: 'wrap',
  maxWidth: '100%',
  bgcolor: P.borderLight,
  p: '4px',
  gap: '4px',
  borderRadius: `${P.controlRadius}px`,
  '& .MuiToggleButton-root': {
    height: 36,
    px: 2,
    border: 0,
    borderRadius: `${P.controlRadiusSmall}px !important`,
    textTransform: 'none',
    fontSize: 14,
    lineHeight: '20px',
    fontWeight: 400,
    // Linje SegmentedControl: every choice in primær, 11.3:1 on the track. The sketch's
    // tekst-svak is 4.0:1 there (WCAG 1.4.3 asks 4.5); the white fill marks the chosen one.
    color: P.text,
  },
  '& .MuiToggleButton-root.Mui-selected': {
    color: P.text,
    fontWeight: 600,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
  },
} as const;
