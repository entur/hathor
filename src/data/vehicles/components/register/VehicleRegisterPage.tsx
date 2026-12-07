/**
 * The register's Kjøretøy page: the vehicles the organisation has access to as one table, with
 * a details panel beside it. Vehicle type, model and vehicle read as one row. The open vehicle
 * (`?id=`) and the filters are in the address, so a link shares them and Back closes the panel.
 * Side by side when the room holds both, else the panel takes the list's place (WCAG 1.4.10).
 * Focus stays in the table when a row is opened from it (the panel follows), and returns to the
 * row when the panel closes.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import CollectionShell from '../../../../pages/shell/CollectionShell.tsx';
import { PANEL_PX } from '../../../../components/register/panelStyle.ts';
import {
  PAGE_FRAME_SX,
  PAGE_SX,
  fitsSideBySide,
  setParam,
} from '../../../../components/register/pageStyle.ts';
import { P } from '../../../../components/register/registerStyle.ts';
import { RegisterTable } from '../../../../components/register/RegisterTable.tsx';
import {
  RowOpenContext,
  openButtonSelector,
  type RowOpen,
} from '../../../../components/register/rowOpen.ts';
import { useMeasuredWidth } from '../../../../components/register/useMeasuredWidth.ts';
import { useOrganisationsContext } from '../../../../contexts/useOrganisationsContext.ts';
import { SR_ONLY } from '../../../../utils/srOnly.ts';
import { useFleets } from '../../../fleets/hooks/useFleets.ts';
import { useVehicles } from '../../hooks/useVehicles.ts';
import { SelectionBar } from './SelectionBar.tsx';
import { selectionKey, useFleetChanges } from './useFleetChanges.ts';
import { VehicleRegisterDetails } from './VehicleRegisterDetails.tsx';
import { toRegisterRow, type VehicleRegisterRow } from './vehicleRegisterRow.ts';
import { useVehicleRegisterConfig } from './useVehicleRegisterConfig.tsx';

const TITLE_KEY = 'register.vehicles.title';
const PANEL_ID = 'register-details';
const ID_PARAM = 'id';

/**
 * The Kjøretøy page of the register.
 *
 * @returns {JSX.Element} the page
 */
export default function VehicleRegisterPage() {
  const { t } = useTranslation();
  const { allData, loading, error, refetch: refetchVehicles } = useVehicles();
  const { allData: physicalFleets, refetch: refetchFleets } = useFleets('PHYSICAL');
  const { data: organisations, currentOrganisation } = useOrganisationsContext();
  const [params, setParams] = useSearchParams();

  const rows = useMemo(() => {
    const names = new Map(organisations.map(o => [o.id, o.name?.value ?? o.id]));
    return allData.map(v => toRegisterRow(v, ref => names.get(ref) ?? ref));
  }, [allData, organisations]);
  const config = useVehicleRegisterConfig(rows);
  // The fleets vehicles can be put in: the organisation's own. A fleet shared with it is read
  // only, and Sobek refuses a change to it.
  const ownFleets = useMemo(
    () => physicalFleets.filter(f => f.dataOwnerRef === currentOrganisation?.id),
    [physicalFleets, currentOrganisation?.id]
  );
  const refetchAll = useCallback(
    () => Promise.all([refetchVehicles(), refetchFleets()]),
    [refetchVehicles, refetchFleets]
  );
  const { status, clearStatus, change } = useFleetChanges({ rows, refetch: refetchAll });

  // The filters, read from the address and written back to it. Replaced, not pushed: Back steps
  // between panels, not through every filter click.
  const filterKeys = useMemo(() => config.filters.map(f => f.key), [config.filters]);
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
  const openVehicle = openId ? rows.find(r => r.id === openId) : undefined;
  // The row last opened from the table: while it is the one shown, focus stays in the table.
  const [openedFromTable, setOpenedFromTable] = useState<string | null>(null);
  const setOpenId = useCallback(
    (id: string | null) => {
      setOpenedFromTable(id);
      // The panel's message was about the vehicle it showed.
      if (id !== openId) clearStatus();
      // The open row again: no second, identical history entry for Back to step through.
      if (id === openId) return;
      setParams(prev => setParam(prev, ID_PARAM, id));
    },
    [openId, setParams, clearStatus]
  );
  const tableOpen = useMemo(
    () => ({
      isOpen: (r: VehicleRegisterRow) => r.id === openId,
      onOpen: (r: VehicleRegisterRow) => setOpenId(r.id),
    }),
    [openId, setOpenId]
  );

  // Side by side when there is room for both; otherwise the panel takes the list's place.
  const wrap = useRef<HTMLDivElement>(null);
  const sideBySide = useMeasuredWidth(wrap, fitsSideBySide);
  const panelOpen = Boolean(openVehicle);
  // Beside the table and opened from it: the table keeps focus. In the list's place, or opened
  // by a link or a shared address, the panel takes it.
  const panelTakesFocus = !sideBySide || openId !== openedFromTable;
  const rowOpen = useMemo<RowOpen>(
    () => ({ openId, panelId: PANEL_ID, open: setOpenId, panelTakesFocus }),
    [openId, setOpenId, panelTakesFocus]
  );

  // When the panel closes, focus goes back to the row that opened it, so it never falls to the
  // page's start (WCAG 2.4.3).
  const lastOpen = useRef<string | null>(null);
  useEffect(() => {
    if (openId) {
      lastOpen.current = openId;
      return;
    }
    const last = lastOpen.current;
    lastOpen.current = null;
    if (last)
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>(openButtonSelector(last))?.focus()
      );
  }, [openId]);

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

  // The tab, a bookmark and a screen reader say where you are (WCAG 2.4.2); the app's own title
  // is put back when the page goes.
  const appTitle = useRef(document.title);
  useEffect(() => {
    const before = appTitle.current;
    document.title = `${t(TITLE_KEY)} – ${before}`;
    return () => {
      document.title = before;
    };
  }, [t]);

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

  const action = (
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
  );
  const openLabel = openVehicle?.registrationNumber || openVehicle?.id;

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
          scrolls as a whole, and the panel stays in view while it does. */}
      <Box ref={wrap} sx={{ display: 'flex', alignItems: 'flex-start' }}>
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
            subtitle={t('register.vehicles.subtitle', { count: rows.length })}
            // Stale while it reads again after a change: the table keeps its ticks and search.
            loading={loading && allData.length === 0}
            error={error}
            actions={action}
            empty={
              rows.length === 0 ? (
                <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
                  <Typography sx={{ color: P.textSubdued }}>
                    {t('register.vehicles.empty')}
                  </Typography>
                  {action}
                </Stack>
              ) : undefined
            }
          >
            <RegisterTable
              config={config}
              rows={rows}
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
                    onChange={(mode, fleets) => void change(mode, selected, fleets, 'table')}
                    onClear={() => {
                      clearStatus();
                      clear();
                    }}
                  />
                ),
              }}
            />
          </CollectionShell>
        </Box>
        {openVehicle && (
          <VehicleRegisterDetails
            id={PANEL_ID}
            vehicle={openVehicle}
            modelCount={rows.filter(r => r.modelId === openVehicle.modelId).length}
            onClose={() => setOpenId(null)}
            fullWidth={!sideBySide}
            fleets={ownFleets}
            status={status?.where === 'panel' ? status : null}
            onChange={(mode, fleets, focus) =>
              void change(mode, [openVehicle], fleets, 'panel', focus)
            }
          />
        )}
      </Box>
    </RowOpenContext.Provider>
  );
}
