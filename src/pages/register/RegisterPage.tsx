/**
 * The register: the vehicles and the fleets the organisation has access to, one table each,
 * with a details panel beside the shown one. Vehicle type, model and vehicle read as one row
 * in Kjøretøy. Each view has its own address (`?view=fleets`); the open row (`?id=`) and the
 * filters are in it too, so a link shares them and Back closes the panel or returns to the
 * view before. Side by side when the room holds both, else the panel takes the list's place
 * (WCAG 1.4.10). Focus stays in the table when a row is opened from it (the panel follows),
 * and returns to the row when the panel closes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import CollectionShell from '../shell/CollectionShell.tsx';
import { PANEL_PX } from '../../components/register/panelStyle.ts';
import {
  PAGE_FRAME_SX,
  PAGE_SX,
  SEGMENT_SX,
  fitsSideBySide,
  setParam,
} from '../../components/register/pageStyle.ts';
import { P } from '../../components/register/registerStyle.ts';
import { RegisterTable } from '../../components/register/RegisterTable.tsx';
import {
  ID_PARAM,
  VIEW_PARAM,
  isRegisterView,
  registerHref,
  type RegisterView,
} from '../../components/register/registerHref.ts';
import {
  RowOpenContext,
  openButtonSelector,
  type RowOpen,
} from '../../components/register/rowOpen.ts';
import { useMeasuredWidth } from '../../components/register/useMeasuredWidth.ts';
import { useOrganisationsContext } from '../../contexts/useOrganisationsContext.ts';
import { SR_ONLY } from '../../utils/srOnly.ts';
import { FleetRegisterDetails } from '../../data/fleets/components/register/FleetRegisterDetails.tsx';
import { toFleetRows } from '../../data/fleets/components/register/fleetRegisterRow.ts';
import { useFleetRegisterConfig } from '../../data/fleets/components/register/useFleetRegisterConfig.tsx';
import { useFleets } from '../../data/fleets/hooks/useFleets.ts';
import { useVehicles } from '../../data/vehicles/hooks/useVehicles.ts';
import { SelectionBar } from '../../data/vehicles/components/register/SelectionBar.tsx';
import {
  selectionKey,
  useFleetChanges,
} from '../../data/vehicles/components/register/useFleetChanges.ts';
import { useVehicleRegisterConfig } from '../../data/vehicles/components/register/useVehicleRegisterConfig.tsx';
import { VehicleRegisterDetails } from '../../data/vehicles/components/register/VehicleRegisterDetails.tsx';
import {
  toRegisterRow,
  type VehicleRegisterRow,
} from '../../data/vehicles/components/register/vehicleRegisterRow.ts';

const TITLE_KEY = 'register.vehicles.title';
const PANEL_ID = 'register-details';
const VIEWS: readonly RegisterView[] = ['vehicles', 'fleets'];

/** A physical fleet's vehicles by model, the most first. */
const modelsOf = (memberIds: readonly string[], vehicles: readonly VehicleRegisterRow[]) => {
  const ids = new Set(memberIds);
  const counts = new Map<string, number>();
  for (const v of vehicles)
    if (ids.has(v.id)) counts.set(v.modelName, (counts.get(v.modelName) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
};

/**
 * The register page: the Kjøretøy and Flåter views.
 *
 * @returns {JSX.Element} the page
 */
export default function RegisterPage() {
  const { t } = useTranslation();
  const { allData, loading, error, refetch: refetchVehicles } = useVehicles();
  const { allData: fleets, refetch: refetchFleets } = useFleets();
  const { data: organisations, currentOrganisation } = useOrganisationsContext();
  const [params, setParams] = useSearchParams();
  const rawView = params.get(VIEW_PARAM);
  const view: RegisterView = isRegisterView(rawView) ? rawView : 'vehicles';

  const orgName = useMemo(() => {
    const names = new Map(organisations.map(o => [o.id, o.name?.value ?? o.id]));
    return (ref: string) => names.get(ref) ?? ref;
  }, [organisations]);
  const vehicleRows = useMemo(
    () => allData.map(v => toRegisterRow(v, orgName)),
    [allData, orgName]
  );
  const fleetRows = useMemo(() => toFleetRows(fleets, orgName), [fleets, orgName]);
  const vehicleConfig = useVehicleRegisterConfig(vehicleRows);
  const fleetConfig = useFleetRegisterConfig(fleetRows);
  // The fleets vehicles can be put in: the organisation's own physical ones. A fleet shared
  // with it is read only, and Sobek refuses a change to it.
  const ownFleets = useMemo(
    () =>
      fleets.filter(f => f.fleetKind === 'PHYSICAL' && f.dataOwnerRef === currentOrganisation?.id),
    [fleets, currentOrganisation?.id]
  );
  const refetchAll = useCallback(
    () => Promise.all([refetchVehicles(), refetchFleets()]),
    [refetchVehicles, refetchFleets]
  );
  const { status, clearStatus, change } = useFleetChanges({
    rows: vehicleRows,
    refetch: refetchAll,
  });

  // The shown view's filters, read from the address and written back to it. Replaced, not
  // pushed: Back steps between views and panels, not through every filter click.
  const filterKeys = useMemo(
    () => (view === 'vehicles' ? vehicleConfig.filters : fleetConfig.filters).map(f => f.key),
    [view, vehicleConfig.filters, fleetConfig.filters]
  );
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

  const openId = params.get(ID_PARAM);
  const openVehicle =
    view === 'vehicles' && openId ? vehicleRows.find(r => r.id === openId) : undefined;
  const openFleet = view === 'fleets' && openId ? fleetRows.find(r => r.id === openId) : undefined;
  // The row last opened from the table: while it is the one shown, focus stays in the table.
  const [openedFromTable, setOpenedFromTable] = useState<string | null>(null);
  const setOpenId = useCallback(
    (id: string | null) => {
      setOpenedFromTable(id);
      // The open row again: no second, identical history entry for Back to step through.
      if (id === openId) return;
      // The panel's message was about the vehicle it showed.
      clearStatus();
      setParams(prev => setParam(prev, ID_PARAM, id));
    },
    [openId, setParams, clearStatus]
  );
  // Every row has an id: one way to open a row for both views.
  const tableOpen = useMemo(
    () => ({
      isOpen: (r: { id: string }) => r.id === openId,
      onOpen: (r: { id: string }) => setOpenId(r.id),
    }),
    [openId, setOpenId]
  );

  // Side by side when there is room for both; otherwise the panel takes the list's place.
  const wrap = useRef<HTMLDivElement>(null);
  const sideBySide = useMeasuredWidth(wrap, fitsSideBySide);
  const panelOpen = Boolean(openVehicle || openFleet);
  // Beside the table and opened from it: the table keeps focus. In the list's place, or opened
  // by a link or a shared address, the panel takes it.
  const panelTakesFocus = !sideBySide || openId !== openedFromTable;
  const rowOpen = useMemo<RowOpen>(
    () => ({ openId, panelId: PANEL_ID, open: setOpenId, panelTakesFocus }),
    [openId, setOpenId, panelTakesFocus]
  );

  // The view's links: a new history entry per view, so Back returns to the view before. A new
  // view closes the panel: the open row belongs to the view it was opened in.
  const lastOpen = useRef<{ id: string; view: RegisterView } | null>(null);
  const segments = useRef<HTMLDivElement>(null);
  const show = (next: RegisterView) => {
    clearStatus();
    // Focus stays on the view's link the user chose, not sent into the table below.
    lastOpen.current = null;
    setParams(new URLSearchParams(registerHref(next)));
  };

  // When the panel closes, focus goes back to the row that opened it; if the row is gone from
  // view (another page, filtered away), to the chosen view's link, so focus never falls to the
  // page's start (WCAG 2.4.3). A link from the panel to the other view sends focus into that
  // view's table: the list the user asked for, not the controls above it.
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

  // Each view its own title, so a tab, a bookmark and a screen reader say where you are
  // (WCAG 2.4.2). The app's own title is put back when the page goes.
  const appTitle = useRef(document.title);
  useEffect(() => {
    document.title = `${t(`register.views.${view}`)} – ${t(TITLE_KEY)} – ${appTitle.current}`;
  }, [t, view]);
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
        // The sketch's 32 px page margin beside the panel; on the right, room for the panel
        // fixed to the screen's edge.
        ml: 'calc(32px - var(--page-inline-pad, 0px))',
        mr: `calc(${PANEL_PX + 32}px - var(--page-inline-pad, 0px))`,
      },
    ];
  }, [panelOpen, sideBySide]);

  const counts: Record<RegisterView, number> = {
    vehicles: vehicleRows.length,
    fleets: fleetRows.length,
  };
  // Only Kjøretøy has a main action yet: registering a vehicle opens its form page.
  const action =
    view === 'vehicles' ? (
      <Button
        component={RouterLink}
        to="/vehicles/new"
        data-edit-id="new"
        variant="contained"
        disableElevation
        startIcon={<AddIcon aria-hidden />}
      >
        {t('register.vehicles.register')}
      </Button>
    ) : undefined;
  const openLabel = openVehicle
    ? openVehicle.registrationNumber || openVehicle.id
    : openFleet?.name;

  return (
    <RowOpenContext.Provider value={rowOpen}>
      {/* The page's one status region, always there, so a new message is read out (WCAG 4.1.3);
          what is shown sits where the change was made. */}
      <Box role="status" sx={SR_ONLY}>
        {status?.text}
      </Box>
      {/* What the panel shows, read out when focus stays in the table (WCAG 4.1.3). */}
      <Box role="status" sx={SR_ONLY}>
        {openLabel && !panelTakesFocus ? t('register.vehicles.details', { name: openLabel }) : ''}
      </Box>
      {/* Not stretched to the page's height: then the list would scroll inside itself. The page
          scrolls as a whole, and the panel (fixed to the screen) stays in view while it does.
          PageShell is a fixed-height frame that clips what overflows it, so the scrolling is
          done here: without it a long list was cut off and its pager never reached. */}
      <Box
        ref={wrap}
        sx={{ display: 'flex', alignItems: 'flex-start', flex: 1, minHeight: 0, overflowY: 'auto' }}
      >
        <Box
          sx={listSx}
          // Escape in the table closes the panel beside it too: focus stays in the table now.
          onKeyDown={e => {
            if (e.key === 'Escape' && panelOpen && sideBySide && !e.defaultPrevented) {
              e.preventDefault();
              setOpenId(null);
            }
          }}
        >
          <CollectionShell
            titleKey={TITLE_KEY}
            subtitle={t(`register.${view}.subtitle`, { count: counts[view] })}
            // Stale while it reads again after a change: the table keeps its ticks and search.
            loading={loading && allData.length === 0}
            error={error}
            actions={action}
            empty={
              counts[view] === 0 ? (
                <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
                  <Typography sx={{ color: P.textSubdued }}>
                    {t(`register.${view}.empty`)}
                  </Typography>
                  {action}
                </Stack>
              ) : undefined
            }
          >
            <Stack sx={{ gap: '20px', flexGrow: 1, minHeight: 0 }}>
              {/* The views are pages with their own address: links in a navigation, the shown
                  one aria-current, not toggle buttons (WCAG 1.3.1). A plain click stays in the
                  page (show); a link can still open in a new tab or be copied. */}
              <Box component="nav" aria-label={t('register.views.label')}>
                <ToggleButtonGroup ref={segments} exclusive value={view} sx={SEGMENT_SX}>
                  {VIEWS.map(v => (
                    <ToggleButton
                      key={v}
                      value={v}
                      component="a"
                      href={registerHref(v)}
                      aria-pressed={undefined}
                      // Every view a Tab stop, as links in a navigation are.
                      tabIndex={0}
                      aria-current={v === view ? 'page' : undefined}
                      onClick={e => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                        e.preventDefault();
                        if (v !== view) show(v);
                      }}
                    >
                      {t(`register.views.${v}`)}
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
              {view === 'vehicles' ? (
                <RegisterTable
                  config={vehicleConfig}
                  rows={vehicleRows}
                  open={tableOpen}
                  panelOpen={panelOpen && sideBySide}
                  filters={urlFilters}
                  onFiltersChange={setUrlFilters}
                  selection={{
                    rowId: r => r.id,
                    bar: (selected, clear, onlyTicked) => (
                      <SelectionBar
                        selected={selected}
                        fleets={ownFleets}
                        onlyTicked={onlyTicked}
                        // Only beside the rows it is about: tick others, and it goes.
                        status={
                          status?.where === 'table' && status.about === selectionKey(selected)
                            ? status
                            : null
                        }
                        onChange={(mode, chosen) => void change(mode, selected, chosen, 'table')}
                        onClear={() => {
                          clearStatus();
                          clear();
                        }}
                      />
                    ),
                  }}
                />
              ) : (
                <RegisterTable
                  config={fleetConfig}
                  rows={fleetRows}
                  open={tableOpen}
                  panelOpen={panelOpen && sideBySide}
                  filters={urlFilters}
                  onFiltersChange={setUrlFilters}
                />
              )}
            </Stack>
          </CollectionShell>
        </Box>
        {openVehicle && (
          <VehicleRegisterDetails
            id={PANEL_ID}
            vehicle={openVehicle}
            modelCount={vehicleRows.filter(r => r.modelId === openVehicle.modelId).length}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
            fleets={ownFleets}
            status={status?.where === 'panel' ? status : null}
            onChange={(mode, chosen, focus) =>
              void change(mode, [openVehicle], chosen, 'panel', focus)
            }
          />
        )}
        {openFleet && (
          <FleetRegisterDetails
            id={PANEL_ID}
            fleet={openFleet}
            models={modelsOf(openFleet.memberIds, vehicleRows)}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
          />
        )}
      </Box>
    </RowOpenContext.Provider>
  );
}
