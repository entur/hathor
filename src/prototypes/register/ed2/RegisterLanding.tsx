/**
 * Prototype: the register landing page of v7 — one page, three views:
 * Kjøretøy (sketch 01, with the column panel of 01c), Flåter (sketch 02) and
 * Kontraktskjøretøy (sketch 17). In Kjøretøy, vehicle type, model and vehicle collapse into a
 * row. Story-only: no route in the app, no Sobek; the rows come in as props. Norwegian text
 * straight from the sketches, not i18n. The look is the sketch's (`registerStyle.ts`), scoped
 * to this page.
 *
 * Each view has its own URL (`?view=fleets`, `?view=contractual`), so links share and Back
 * moves between views. Each view is a {@link RegisterTable} with its config from `views.tsx`.
 * Every view is as wide (sketches 02 and 17: 1344 px) and centred on the screen, so the
 * title, actions and views stay put when the view changes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import i18next from 'i18next';
import {
  Box,
  Button,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  type Theme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import UploadIcon from '@mui/icons-material/Upload';
import { useMatch, useSearchParams } from 'react-router-dom';
import CollectionShell from '../../../pages/shell/CollectionShell.tsx';
import { RegisterTable } from './RegisterTable.tsx';
import {
  openButtonSelector,
  RowOpenContext,
  type RowOpen,
} from '../../../components/register/rowOpen.ts';
import {
  changeFleets,
  fleetCounts,
  restoreRows,
  selectionKey,
  type FleetMode,
  type FleetStatus,
} from './fleetActions.ts';
import { PANEL_PX } from '../../../components/register/panelStyle.ts';
import { SR_ONLY } from '../../../utils/srOnly.ts';
import { SelectionBar } from './SelectionBar.tsx';
import { useMeasuredWidth } from '../../../components/register/useMeasuredWidth.ts';
import { VehicleDetails } from './VehicleDetails.tsx';
import { VehicleFullView } from './VehicleFullView.tsx';
import { CONTRACTS, FLEETS, VEHICLES } from './views.tsx';
import { ContractDetails } from './ContractDetails.tsx';
import { FleetDetails } from './FleetDetails.tsx';
import { ID_PARAM, VIEW_PARAM, isView, registerHref, type View } from './registerHref.ts';
import type { ContractRow, FleetRow, RegisterFleet, RegisterRow } from '../registerData.ts';
import { P } from '../../../components/register/registerStyle.ts';

// CollectionShell translates its title by key; the prototype's key lives here, not in the
// product's translation files.
const TITLE_KEY = 'prototypes.register.title';
i18next.addResource('nb', 'translation', TITLE_KEY, 'Registeret');
i18next.addResource('en', 'translation', TITLE_KEY, 'Registeret');

/**
 * The page's width in every view (the sketches' 1344 px card): the same frame whichever view
 * or columns are shown, so nothing moves sideways on a switch (Nielsen #4). The columns share
 * it in the sketch's proportions; more than fit, and the table scrolls inside its card.
 */
const PAGE_PX = 1344;

// The sketch's look over hathor's components, for this page only.
const PAGE_SX = {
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

/** The page alone: PAGE_PX wide, centred on the whole screen, not just the room beside the
 *  side navigation. The left margin puts the page's middle at the screen's middle and is never
 *  below 0, so where the side navigation is in the way the page moves right just enough to
 *  clear it. A fixed margin (not auto) keeps it filling the room up to PAGE_PX on a narrower
 *  screen. */
const PAGE_FRAME_SX = [
  PAGE_SX,
  {
    flex: 1,
    minWidth: 0,
    maxWidth: PAGE_PX,
    ml: `max(0px, calc((100vw - ${PAGE_PX}px) / 2 - var(--nav-rail-width, 0px) - var(--page-inline-pad, 0px)))`,
  },
];

const SEGMENT_SX = {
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

/** Each view's filter keys: in the address while the view is shown, gone when it changes. */
const FILTER_KEYS: Record<View, readonly string[]> = {
  vehicles: VEHICLES.filters.map(f => f.key),
  fleets: FLEETS.filters.map(f => f.key),
  contractual: CONTRACTS.filters.map(f => f.key),
};
const PANEL_ID = 'register-details';
/** Narrower than the panel plus this, and the panel takes the list's place (WCAG 1.4.10). */
const MIN_LIST_PX = 600;
/** Side by side when the room holds the panel and a usable list. */
const fitsSideBySide = (px: number) => px >= PANEL_PX + MIN_LIST_PX;
const setParam = (prev: URLSearchParams, key: string, value: string | null) => {
  const p = new URLSearchParams(prev);
  if (value === null) p.delete(key);
  else p.set(key, value);
  return p;
};
const rowIdOf = (r: RegisterRow) => r.id;

/**
 * An action's icon, before its words: Add on what creates, Upload on the import. Decoration:
 * the words say it, so a screen reader reads them once (MUI's icons are aria-hidden).
 */
const actionIcon = (action: string) =>
  action === 'Importer fil' ? <UploadIcon aria-hidden /> : <AddIcon aria-hidden />;

/** What the page shows around each view: its tab, subtitle, main action and empty text. */
const VIEW_PAGE: Record<
  View,
  { label: string; subtitle: (n: number) => string; primary: string; empty: string }
> = {
  vehicles: {
    label: 'Kjøretøy',
    subtitle: n => `${n} kjøretøy du har tilgang til`,
    primary: 'Registrer kjøretøy',
    empty:
      'Du har ingen kjøretøy i registeret ennå. Registrer det første, eller importer en liste fra Autosys.',
  },
  fleets: {
    label: 'Flåter',
    subtitle: n => `${n} flåter du har tilgang til`,
    // The view's own thing, as the other two views and its empty text ("Lag en flåte").
    primary: 'Ny flåte',
    empty: 'Du har ingen flåter ennå. Lag en flåte for å samle kjøretøy som brukes sammen.',
  },
  contractual: {
    label: 'Kontraktskjøretøy',
    subtitle: n => `${n} kontraktskjøretøy du har opprettet eller som brukes i dine avtaler`,
    primary: 'Nytt kontraktskjøretøy',
    empty: 'Du har ingen kontraktskjøretøy ennå. Opprett et kravsett som kan brukes i avtaler.',
  },
};

export interface RegisterLandingProps {
  vehicles: RegisterRow[];
  fleets: FleetRow[];
  contracts: ContractRow[];
  loading?: boolean;
  error?: string | null;
  /** Kjøretøy rows ticked from the start, by id: a story's starting point (sketch 12). */
  selectedIds?: string[];
}

/**
 * The secondary actions behind one button on a phone (NN/g complex apps #6: less in sight,
 * nothing taken away). A menu button: Arrow keys move in the menu, Escape closes it and focus
 * goes back to the button (MUI Menu).
 */
function MoreActions({ actions }: { actions: string[] }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <IconButton
        aria-label="Flere handlinger"
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
        aria-controls={anchor ? 'register-more-actions' : undefined}
        onClick={e => setAnchor(e.currentTarget)}
        sx={{ border: `1px solid ${P.text}`, borderRadius: `${P.controlRadius}px`, color: P.text }}
      >
        <MoreHorizIcon />
      </IconButton>
      <Menu
        id="register-more-actions"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
      >
        {actions.map(a => (
          <MenuItem key={a} onClick={() => setAnchor(null)}>
            <ListItemIcon sx={{ color: P.text }}>{actionIcon(a)}</ListItemIcon>
            {a}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/**
 * The register landing page: title, the view's actions, the Kjøretøy / Flåter /
 * Kontraktskjøretøy switch, and the shown view.
 *
 * @param {RegisterLandingProps} props each view's rows, and the load state
 * @returns {JSX.Element} the page
 */
export function RegisterLanding({
  vehicles: givenVehicles,
  fleets,
  contracts,
  loading = false,
  error = null,
  selectedIds,
}: RegisterLandingProps) {
  const [params, setParams] = useSearchParams();
  const raw = params.get(VIEW_PARAM);
  const view: View = isView(raw) ? raw : 'vehicles';

  // The vehicles as the prototype changes them (sketches 12, 12b): kept here, lost on reload.
  // New ones given (a story's controls): those, and the changes go.
  const [vehicles, setVehicles] = useState(givenVehicles);
  const [given, setGiven] = useState(givenVehicles);
  if (given !== givenVehicles) {
    setGiven(givenVehicles);
    setVehicles(givenVehicles);
  }
  const fleetSizes = useMemo(() => fleetCounts(vehicles), [vehicles]);
  // The last change, until the next one, with its Undo (sketch 12c).
  const [status, setStatus] = useState<FleetStatus | null>(null);
  const statusSeq = useRef(0);
  const announce = (next: Omit<FleetStatus, 'id'>) =>
    setStatus({ ...next, id: ++statusSeq.current });
  const changeFleetsOf = (
    mode: FleetMode,
    chosen: readonly RegisterRow[],
    fleets: RegisterFleet[],
    where: FleetStatus['where'],
    focus?: FleetStatus['focus']
  ) => {
    const change = changeFleets(mode, vehicles, chosen, fleets);
    const about = where === 'table' ? selectionKey(chosen) : undefined;
    setVehicles(change.next);
    announce({
      text: change.text,
      where,
      about,
      focus,
      undo: () => {
        setVehicles(now => restoreRows(now, change.before));
        announce({ text: 'Endringen er angret.', where, about, focus: 'text' });
      },
    });
  };
  // The row whose panel was open last, and the segments: where focus goes when it closes.
  const lastOpen = useRef<{ id: string; view: View } | null>(null);
  const segments = useRef<HTMLDivElement>(null);
  // A new history entry per view, so Back returns to the view before. A new view closes the
  // panel: the open row belongs to the view it was opened in.
  const show = (next: View) => {
    setStatus(null);
    // Focus stays on the view's link the user chose, not sent into the table below.
    lastOpen.current = null;
    setParams(new URLSearchParams(registerHref(next)));
  };
  // The shown view's filters, read from the address and written back to it. Replaced, not
  // pushed: Back steps between views and panels, not through every filter click.
  const filterKeys = FILTER_KEYS[view];
  // Keyed on the filters' own values, so opening a row (a new address) keeps the same object
  // and the table does not filter its rows again.
  const filterKey = JSON.stringify(Object.fromEntries(filterKeys.map(k => [k, params.getAll(k)])));
  const urlFilters = useMemo(() => JSON.parse(filterKey) as Record<string, string[]>, [filterKey]);
  const setUrlFilters = useCallback(
    (next: Record<string, string[]>) =>
      setParams(
        prev => {
          const p = new URLSearchParams(prev);
          for (const k of filterKeys) {
            p.delete(k);
            for (const value of next[k] ?? []) p.append(k, value);
          }
          return p;
        },
        { replace: true }
      ),
    [filterKeys, setParams]
  );

  // Fleets with today's vehicle counts: the Innhold column, the panel and the vehicles
  // filtered on a fleet say the same number, also after Legg i flåte or Fjern.
  const fleetRows = useMemo(
    () =>
      fleets.map(f =>
        f.content.of === 'kjøretøy'
          ? { ...f, content: { ...f.content, count: fleetSizes.get(f.name) ?? 0 } }
          : f
      ),
    [fleets, fleetSizes]
  );

  // The details panel: a vehicle (sketch 10), a fleet (02b–02e), a contractual vehicle (17b).
  const openId = params.get(ID_PARAM);
  const openVehicle =
    view === 'vehicles' && openId ? vehicles.find(v => v.id === openId) : undefined;
  const openFleet = view === 'fleets' && openId ? fleetRows.find(f => f.id === openId) : undefined;
  const openContract =
    view === 'contractual' && openId ? contracts.find(c => c.id === openId) : undefined;
  // The row last opened from the table: while it is the one shown, focus stays in the table.
  const [openedFromTable, setOpenedFromTable] = useState<string | null>(null);
  const setOpenId = useCallback(
    (id: string | null) => {
      setOpenedFromTable(id);
      // The open row again: no second, identical history entry for Back to step through.
      if (id === openId) return;
      // The panel's message was about the vehicle it showed.
      setStatus(s => (s?.where === 'panel' ? null : s));
      setParams(prev => setParam(prev, ID_PARAM, id));
    },
    [openId, setParams]
  );
  // Every row has an id: one way to open a row for all three views.
  const tableOpen = useMemo(
    () => ({
      isOpen: (r: { id: string }) => r.id === openId,
      onOpen: (r: { id: string }) => setOpenId(r.id),
    }),
    [openId, setOpenId]
  );
  // When the panel closes, by Close, Escape or Back, focus goes back to the row that opened it;
  // if the row is gone from view (another page, filtered away), to the chosen view's segment,
  // so focus never falls to the page's start (WCAG 2.4.3). A link from the panel to another
  // view ("Se kjøretøyene i registertabellen") sends focus into that view's table instead:
  // the list the user asked for, not the controls above it.
  useEffect(() => {
    if (openId) {
      lastOpen.current = { id: openId, view };
      return;
    }
    const last = lastOpen.current;
    lastOpen.current = null;
    if (last)
      requestAnimationFrame(() =>
        (
          (last.view === view
            ? document.querySelector<HTMLElement>(openButtonSelector(last.id))
            : // The table's first column header (not Velg alle, which a Space would tick).
              document.querySelector<HTMLElement>(
                '[role="grid"] [role="columnheader"]:not([data-field="__check__"])'
              )) ?? segments.current?.querySelector<HTMLElement>('[aria-current="page"]')
        )?.focus()
      );
  }, [openId, view]);

  // Side by side when there is room for both; otherwise the panel takes the list's place.
  const fullView = useMatch('/register/kjoretoy/:id');
  const wrap = useRef<HTMLDivElement>(null);
  const sideBySide = useMeasuredWidth(wrap, fitsSideBySide, Boolean(fullView));
  const panelOpen = Boolean(openVehicle || openFleet || openContract);
  // Beside the table and opened from it: the table keeps focus. In the list's place, or opened
  // by a link or a shared address, the panel takes it.
  const panelTakesFocus = !sideBySide || openId !== openedFromTable;
  const rowOpen = useMemo<RowOpen>(
    () => ({ openId, panelId: PANEL_ID, open: setOpenId, panelTakesFocus }),
    [openId, setOpenId, panelTakesFocus]
  );
  // What the panel shows, read out when focus stays in the table (WCAG 4.1.3).
  const openLabel = openVehicle?.registrationNumber ?? openFleet?.name ?? openContract?.name;
  // Opening the panel narrows the table, which then draws its rows anew (a frame or two later,
  // once it has measured its room) and drops focus: put it back on the open row's cell, so the
  // arrow keys go on from there. Only while focus is lost, for a few frames at most.
  useEffect(() => {
    if (!openId || panelTakesFocus) return;
    let frame = 0;
    let handle = 0;
    const restore = () => {
      if (document.activeElement === document.body)
        document
          .querySelector(openButtonSelector(openId))
          ?.closest<HTMLElement>('[role="gridcell"]')
          ?.focus();
      if (++frame < 10) handle = requestAnimationFrame(restore);
    };
    handle = requestAnimationFrame(restore);
    return () => cancelAnimationFrame(handle);
  }, [openId, panelTakesFocus]);

  const counts: Record<View, number> = {
    vehicles: vehicles.length,
    fleets: fleetRows.length,
    contractual: contracts.length,
  };
  const page = VIEW_PAGE[view];
  const count = counts[view];
  // A phone: the view's main action alone, the rest in a menu, so the list starts higher up.
  const phone = useMediaQuery((t: Theme) => t.breakpoints.down('sm'));

  // Each view its own title, so a tab, a bookmark and a screen reader say where you are
  // (WCAG 2.4.2). The app's own title is put back when the page goes.
  const appTitle = useRef(document.title);
  useEffect(() => {
    document.title = `${page.label} – Registeret – ${appTitle.current}`;
  }, [page.label]);
  useEffect(() => {
    const before = appTitle.current;
    return () => {
      document.title = before;
    };
  }, []);

  // With the panel beside it the page fills the room left, from the left edge.
  const listSx = useMemo(() => {
    if (!panelOpen) return PAGE_FRAME_SX;
    if (!sideBySide) return { display: 'none' };
    return [
      PAGE_SX,
      {
        flex: 1,
        minWidth: 0,
        // The sketch's 32 px page margin beside the panel, not the 48 of the page alone, so
        // the table's columns fit; on the right, room for the panel fixed to the screen's edge.
        ml: 'calc(32px - var(--page-inline-pad, 0px))',
        mr: `calc(${PANEL_PX + 32}px - var(--page-inline-pad, 0px))`,
      },
    ];
  }, [panelOpen, sideBySide]);

  // What every view's table gets alike.
  const tableProps = {
    open: tableOpen,
    panelOpen: panelOpen && sideBySide,
    filters: urlFilters,
    onFiltersChange: setUrlFilters,
  };

  // Importer fil in every view (the designer's call, though sketch 17 has none): named by its
  // source, not its content, since a file may hold vehicles, fleets or contractual vehicles and
  // what an import accepts is not decided yet. Ny flåte too, except in Flåter, where it is the
  // main action. Buttons that do nothing yet.
  const secondary = ['Importer fil', 'Ny flåte'].filter(a => a !== page.primary);
  const actions = (
    <Stack
      direction="row"
      // From the left under the title on a phone, to the right beside it otherwise.
      sx={{ gap: 1.5, flexWrap: 'wrap', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}
    >
      {!phone &&
        secondary.map(a => (
          <Button key={a} variant="outlined" startIcon={actionIcon(a)}>
            {a}
          </Button>
        ))}
      <Button variant="contained" disableElevation startIcon={actionIcon(page.primary)}>
        {page.primary}
      </Button>
      {/* On a phone the main action first, the menu after it: read and tabbed in that order. */}
      {phone && <MoreActions actions={secondary} />}
    </Stack>
  );

  if (fullView)
    return <VehicleFullView vehicle={vehicles.find(v => v.id === fullView.params.id)} />;

  return (
    <RowOpenContext.Provider value={rowOpen}>
      {/* The page's one status region, always there, so a new message is read out
          (WCAG 4.1.3); what is shown sits where the change was made. Before the row of list
          and panel, so it takes no room in it. */}
      <Box role="status" sx={SR_ONLY}>
        {status?.text}
      </Box>
      <Box role="status" sx={SR_ONLY}>
        {openLabel && !panelTakesFocus ? `Detaljer for ${openLabel} vises.` : ''}
      </Box>
      {/* Not stretched to the page's height: then the list would scroll inside itself. The
          page scrolls as a whole, and the panel stays in view while it does. */}
      <Box ref={wrap} sx={{ display: 'flex', alignItems: 'flex-start' }}>
        <Box
          sx={listSx}
          // Escape in the table closes the panel beside it too: focus stays in the table now.
          // The chips' and menus' own panels handle their Escape first (and are elsewhere).
          onKeyDown={e => {
            if (e.key === 'Escape' && panelOpen && sideBySide && !e.defaultPrevented) {
              e.preventDefault();
              setOpenId(null);
            }
          }}
        >
          <CollectionShell
            titleKey={TITLE_KEY}
            subtitle={page.subtitle(count)}
            loading={loading}
            error={error}
            actions={actions}
            empty={
              count === 0 ? (
                <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
                  <Typography sx={{ color: P.textSubdued }}>{page.empty}</Typography>
                  {actions}
                </Stack>
              ) : undefined
            }
          >
            <Stack sx={{ gap: '20px', flexGrow: 1, minHeight: 0 }}>
              {/* The views are pages with their own address: links in a navigation, the
                  shown one aria-current, not toggle buttons (WCAG 1.3.1). A plain click stays
                  in the page (show); a link can still open in a new tab or be copied. */}
              <Box component="nav" aria-label="Visninger i registeret">
                <ToggleButtonGroup ref={segments} exclusive value={view} sx={SEGMENT_SX}>
                  {(Object.keys(VIEW_PAGE) as View[]).map(v => (
                    <ToggleButton
                      key={v}
                      value={v}
                      component="a"
                      href={registerHref(v)}
                      aria-pressed={undefined}
                      // Every view a Tab stop, as links in a navigation are (the group would make
                      // them one stop with arrow keys, a toolbar's way).
                      tabIndex={0}
                      aria-current={v === view ? 'page' : undefined}
                      onClick={e => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                        e.preventDefault();
                        if (v !== view) show(v);
                      }}
                    >
                      {VIEW_PAGE[v].label}
                      <Box
                        component="span"
                        // Subdued only on the chosen one's white (5.6:1), not on the track. The
                        // space (trimmed on screen) keeps "Kjøretøy 40" two words to a screen reader.
                        sx={{
                          ml: '6px',
                          color: v === view ? P.textSubdued : 'inherit',
                          fontSize: 12,
                          fontWeight: 500,
                        }}
                      >
                        {' '}
                        {counts[v]}
                      </Box>
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>
              {view === 'vehicles' && (
                <RegisterTable
                  config={VEHICLES}
                  rows={vehicles}
                  {...tableProps}
                  selection={{
                    rowId: rowIdOf,
                    initial: selectedIds,
                    bar: (selected, clear, onlyTicked) => (
                      <SelectionBar
                        selected={selected}
                        onlyTicked={onlyTicked}
                        counts={fleetSizes}
                        // Only beside the rows it is about: tick others, and it goes.
                        status={
                          status?.where === 'table' && status.about === selectionKey(selected)
                            ? status
                            : null
                        }
                        onChange={(mode, fleets) => changeFleetsOf(mode, selected, fleets, 'table')}
                        onClear={() => {
                          setStatus(null);
                          clear();
                        }}
                      />
                    ),
                  }}
                />
              )}
              {view === 'fleets' && (
                <RegisterTable config={FLEETS} rows={fleetRows} {...tableProps} />
              )}
              {view === 'contractual' && (
                <RegisterTable config={CONTRACTS} rows={contracts} {...tableProps} />
              )}
            </Stack>
          </CollectionShell>
        </Box>
        {openVehicle && (
          <VehicleDetails
            id={PANEL_ID}
            vehicle={openVehicle}
            modelCount={vehicles.filter(v => v.model.id === openVehicle.model.id).length}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
            counts={fleetSizes}
            status={status?.where === 'panel' ? status : null}
            onChange={(mode, fleets, focus) =>
              changeFleetsOf(mode, [openVehicle], fleets, 'panel', focus)
            }
          />
        )}
        {openFleet && (
          <FleetDetails
            id={PANEL_ID}
            fleet={openFleet}
            fleets={fleetRows}
            contracts={contracts}
            vehicles={vehicles}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
          />
        )}
        {openContract && (
          <ContractDetails
            id={PANEL_ID}
            contract={openContract}
            fleets={fleetRows}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
          />
        )}
      </Box>
    </RowOpenContext.Provider>
  );
}
