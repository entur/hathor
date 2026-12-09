/**
 * The register: the vehicles and the fleets the organisation has access to, one table each,
 * with a details panel beside the shown one. Vehicle type, model and vehicle read as one row
 * in Kjøretøy. Each view has its own address (`/vehicles`, `/fleets`); the open row (`?id=`) and the
 * filters are in it too, so a link shares them and Back closes the panel or returns to the
 * view before. Side by side when the room holds both, else the panel takes the list's place
 * (WCAG 1.4.10). Focus stays in the table when a row is opened from it (the panel follows),
 * and returns to the row when the panel closes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { returnState } from '../shell/returnTo.ts';
import CollectionShell from '../shell/CollectionShell.tsx';
import { PANEL_PX } from '../../components/register/panelStyle.ts';
import {
  PAGE_FULL_SX,
  PAGE_SX,
  fitsSideBySide,
  setParam,
} from '../../components/register/pageStyle.ts';
import { P } from '../../components/register/registerStyle.ts';
import { RegisterNav } from '../../components/register/RegisterNav.tsx';
import { RegisterTable } from '../../components/register/RegisterTable.tsx';
import { ID_PARAM, registerHref, viewOfPath } from '../../components/register/registerHref.ts';
import type { RegisterView } from '../../components/register/registryPlaces.ts';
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
import { ContractualRegisterDetails } from '../../data/vehicle-types/components/register/ContractualRegisterDetails.tsx';
import { toContractualRows } from '../../data/vehicle-types/components/register/contractualRegisterRow.ts';
import { useContractualRegisterConfig } from '../../data/vehicle-types/components/register/useContractualRegisterConfig.tsx';
import { useVehicleTypes } from '../../data/vehicle-types/hooks/useVehicleTypes.ts';
import { VEHICLE_TYPE_KIND_CONFIG } from '../../data/vehicle-types/utils/vehicleTypeKindConfig.ts';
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
/** A view's texts sit under `register.<this>`: its own key, but for the contract vehicles. */
const copyOf = (view: RegisterView) => (view === 'contractualVehicleTypes' ? 'contractual' : view);
/** The form page of a contractual vehicle type: the editor until the register has its own. */
const CONTRACTUAL_PATH = VEHICLE_TYPE_KIND_CONFIG.CONTRACTUAL.path;

/** A physical fleet's vehicles by model, the most first. */
const modelsOf = (memberIds: readonly string[], vehicles: readonly VehicleRegisterRow[]) => {
  const ids = new Set(memberIds);
  const counts = new Map<string, number>();
  for (const v of vehicles)
    if (ids.has(v.id)) counts.set(v.modelName, (counts.get(v.modelName) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
};

/**
 * The register page: the Kjøretøy, Flåter and Kontraktskjøretøy views.
 *
 * @returns {JSX.Element} the page
 */
// A column the shell fills, so the table inside gets the frame's height and scrolls its rows.
const FILL_SX = { display: 'flex', flexDirection: 'column', '& > div': { flex: 1, minHeight: 0 } };

export default function RegisterPage() {
  const { t } = useTranslation();
  const {
    allData,
    loading: vehiclesLoading,
    error: vehiclesError,
    refetch: refetchVehicles,
  } = useVehicles();
  const {
    allData: fleets,
    loading: fleetsLoading,
    error: fleetsError,
    refetch: refetchFleets,
  } = useFleets();
  const {
    allData: contractualTypes,
    loading: typesLoading,
    error: typesError,
  } = useVehicleTypes('CONTRACTUAL');
  const { data: organisations, currentOrganisation } = useOrganisationsContext();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const view: RegisterView = viewOfPath(location.pathname);
  const navigate = useNavigate();
  // Each view stands on its own query: the shell's loading and error follow the view shown, so
  // one query failing does not replace the other view's table. The other query's data is still
  // there for what joins it in (the fleets a vehicle is in, the vehicles a fleet holds). Stale
  // while it reads again after a change: only a first load, with nothing yet, is loading.
  const vehiclesPending = vehiclesLoading && allData.length === 0;
  const fleetsPending = fleetsLoading && fleets.length === 0;
  const typesPending = typesLoading && contractualTypes.length === 0;
  const loading = {
    vehicles: vehiclesPending,
    fleets: fleetsPending,
    contractualVehicleTypes: typesPending,
  }[view];
  const error = {
    vehicles: vehiclesError,
    fleets: fleetsError,
    contractualVehicleTypes: typesError,
  }[view];

  const orgName = useMemo(() => {
    const names = new Map(organisations.map(o => [o.id, o.name?.value ?? o.id]));
    return (ref: string) => names.get(ref) ?? ref;
  }, [organisations]);
  const vehicleRows = useMemo(
    () => allData.map(v => toRegisterRow(v, orgName)),
    [allData, orgName]
  );
  const fleetRows = useMemo(() => toFleetRows(fleets, orgName), [fleets, orgName]);
  const contractualRows = useMemo(
    () => toContractualRows(contractualTypes, fleets),
    [contractualTypes, fleets]
  );
  const vehicleConfig = useVehicleRegisterConfig(vehicleRows);
  const fleetConfig = useFleetRegisterConfig(fleetRows);
  const contractualConfig = useContractualRegisterConfig(contractualRows);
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
  const filterKeys = useMemo(() => {
    const config = {
      vehicles: vehicleConfig,
      fleets: fleetConfig,
      contractualVehicleTypes: contractualConfig,
    };
    return config[view].filters.map(f => f.key);
  }, [view, vehicleConfig, fleetConfig, contractualConfig]);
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
  const openContractual =
    view === 'contractualVehicleTypes' && openId
      ? contractualRows.find(r => r.id === openId)
      : undefined;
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
  const panelOpen = Boolean(openVehicle || openFleet || openContractual);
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
    void navigate(registerHref(next));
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
    if (!panelOpen) return [...PAGE_FULL_SX, FILL_SX];
    if (!sideBySide) return { display: 'none' };
    return [
      PAGE_SX,
      FILL_SX,
      {
        flex: 1,
        minWidth: 0,
        // From the shell's own gutter, as without the panel; on the right, room for the panel
        // fixed to the screen's edge.
        mr: `calc(${PANEL_PX + 32}px - var(--page-inline-pad, 0px))`,
      },
    ];
  }, [panelOpen, sideBySide]);

  const counts: Record<RegisterView, number> = {
    vehicles: vehicleRows.length,
    fleets: fleetRows.length,
    contractualVehicleTypes: contractualRows.length,
  };
  // The bar's counts: a view's own, once its query has answered, not a 0 for one that failed.
  const navCounts: Partial<Record<RegisterView, number>> = {
    vehicles: vehiclesPending || vehiclesError ? undefined : counts.vehicles,
    fleets: fleetsPending || fleetsError ? undefined : counts.fleets,
    contractualVehicleTypes:
      typesPending || typesError ? undefined : counts.contractualVehicleTypes,
  };
  // Kjøretøy and Kontraktskjøretøy have a main action: it opens the record's form page.
  const newPath = { vehicles: '/vehicles/new', contractualVehicleTypes: `${CONTRACTUAL_PATH}/new` }[
    view as 'vehicles' | 'contractualVehicleTypes'
  ];
  const action = newPath ? (
    <Button
      component={RouterLink}
      to={newPath}
      state={returnState(location)}
      data-edit-id="new"
      variant="contained"
      disableElevation
      startIcon={<AddIcon aria-hidden />}
    >
      {t(view === 'vehicles' ? 'register.vehicles.register' : 'register.contractual.new')}
    </Button>
  ) : undefined;
  const openLabel = openVehicle
    ? openVehicle.registrationNumber || openVehicle.id
    : (openFleet?.name ?? openContractual?.name);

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
      {/* Stretched to the frame's height, as the other collection pages: the toolbar and pager
          stay put and only the rows scroll, so the page has one scrollbar, not two. */}
      <Box ref={wrap} sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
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
            // A view's count is shown once its own query has answered.
            nav={<RegisterNav ref={segments} current={view} counts={navCounts} onShowView={show} />}
            subtitle={t(`register.${copyOf(view)}.subtitle`, { count: counts[view] })}
            // Stale while it reads again after a change: the table keeps its ticks and search.
            loading={loading}
            error={error}
            actions={action}
            empty={
              counts[view] === 0 ? (
                <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
                  <Typography sx={{ color: P.textSubdued }}>
                    {t(`register.${copyOf(view)}.empty`)}
                  </Typography>
                  {action}
                </Stack>
              ) : undefined
            }
          >
            <Stack sx={{ gap: '20px', flexGrow: 1, minHeight: 0 }}>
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
              ) : view === 'fleets' ? (
                <RegisterTable
                  config={fleetConfig}
                  rows={fleetRows}
                  open={tableOpen}
                  panelOpen={panelOpen && sideBySide}
                  filters={urlFilters}
                  onFiltersChange={setUrlFilters}
                />
              ) : (
                <RegisterTable
                  config={contractualConfig}
                  rows={contractualRows}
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
        {openContractual && (
          <ContractualRegisterDetails
            id={PANEL_ID}
            type={openContractual}
            editPath={CONTRACTUAL_PATH}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
          />
        )}
      </Box>
    </RowOpenContext.Provider>
  );
}
