/**
 * Prototype, 2nd edition: the register landing page of v7 (sketch 01, "Registeret – kjøretøy",
 * with the column panel of 01c). One list where vehicle type, model and vehicle collapse into
 * a row. Story-only: no route, no Sobek, data comes in as `rows`. Norwegian text straight from
 * the sketch, not i18n. The look is the sketch's (`registerStyle.ts`), scoped to this page.
 *
 * Closes the gaps the Figma review of the first build (1st edition, removed) found: the sketch's column widths, an
 * initial sort on Reg.nr., no header separators, the sketch's search field, segmented
 * control, buttons, checkboxes and cell padding, "Flere filtre", text-only transport mode.
 * Left as in the first build: the pager under the card (the product's), "Velg kolonner"
 * below its button (the designer's call).
 */
import { useMemo, useState } from 'react';
import i18next from 'i18next';
import {
  Box,
  Button,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import {
  createEntityCollection,
  defaultCollectionQuery,
  type CollectionQuery,
  type EntityCollectionProps,
  type FieldEntry,
} from '../../../components/collection/index.ts';
import { transportModeLabelKey } from '../../../data/netex/transportMode.ts';
import { useCollectionLabels } from '../../../hooks/useCollectionLabels.ts';
import CollectionShell from '../../../pages/shell/CollectionShell.tsx';
import { ColumnPicker, type PickerGroup } from './ColumnPicker.tsx';
import { FilterChip } from './FilterChip.tsx';
import { FleetChips } from './FleetChips.tsx';
import {
  filterValues,
  REGISTER_COUNTS,
  REGISTER_FILTERS,
  registerFields,
  type RegisterField,
  type RegisterFilterKey,
  type RegisterRow,
} from '../registerData.ts';
import { P } from '../registerStyle.ts';

type Props = EntityCollectionProps<RegisterRow, RegisterField>;
type Entry = FieldEntry<RegisterField, RegisterRow>;

const Collection = createEntityCollection(registerFields);

// CollectionShell translates its title by key; the prototype's key lives here, not in the
// product's translation files.
const TITLE_KEY = 'prototypes.register.title';
i18next.addResource('nb', 'translation', TITLE_KEY, 'Registeret');
i18next.addResource('en', 'translation', TITLE_KEY, 'Registeret');

/** ISO date → 10.11.2026, the Norwegian format. Sort still reads the ISO value. */
const norwegianDate = (iso: string) => iso.split('-').reverse().join('.');
const dateEntry = (field: 'changed' | 'buildDate' | 'registrationDate', label: string): Entry => ({
  field,
  label,
  render: r => norwegianDate(r[field]),
  text: r => norwegianDate(r[field]),
});
const modeText = (r: RegisterRow) => i18next.t(transportModeLabelKey(r.transportMode));

/** Every column, in the sketch's order. The first two are always shown. */
const ALL_COLUMNS: Entry[] = [
  { field: 'nmrId', label: 'NMR-ID' },
  { field: 'registrationNumber', label: 'Reg.nr.' },
  { field: 'operationalNumber', label: 'Driftsnr.' },
  { field: 'model', label: 'Modell' },
  { field: 'modelId', label: 'Modell-ID' },
  // Text only, as the sketch (the product draws an icon beside it).
  { field: 'transportMode', label: 'Transportmodus', render: modeText, text: modeText },
  { field: 'owner', label: 'Eier' },
  {
    field: 'fleetList',
    label: 'Flåter',
    render: r => <FleetChips registrationNumber={r.registrationNumber} fleets={r.fleets} />,
  },
  dateEntry('changed', 'Sist endret'),
  { field: 'chassisNumber', label: 'Understellsnr.' },
  dateEntry('buildDate', 'Byggedato'),
  dateEntry('registrationDate', 'Registreringsdato'),
];
const label = (key: RegisterField) => ALL_COLUMNS.find(c => c.field === key)?.label ?? key;
const pick = (...keys: RegisterField[]) => keys.map(key => ({ key, label: label(key) }));
const FIXED = pick('nmrId', 'registrationNumber');
/** The panel's groups, as sketch 01c sorts them. */
const GROUPS: PickerGroup[] = [
  {
    label: 'Kjøretøy',
    columns: pick(
      'operationalNumber',
      'owner',
      'fleetList',
      'changed',
      'chassisNumber',
      'buildDate',
      'registrationDate'
    ),
  },
  { label: 'Modell', columns: pick('model', 'modelId', 'transportMode') },
];
/** Shown before anyone picks: the sketch's nine. */
const DEFAULT_VISIBLE: string[] = [
  'operationalNumber',
  'model',
  'modelId',
  'transportMode',
  'owner',
  'fleetList',
  'changed',
];

/** The sketch's column widths in px; a column it doesn't show gets 140. */
const WIDTHS: Partial<Record<RegisterField, number>> = {
  nmrId: 150,
  registrationNumber: 100,
  operationalNumber: 80,
  model: 200,
  modelId: 170,
  transportMode: 100,
  owner: 130,
  fleetList: 256,
  // The sketch has 110; 2 px less so the card's own border fits the 1344 px it has at 1440.
  changed: 108,
};
/** A column the sketch doesn't size. */
const DEFAULT_WIDTH = 140;
const widthOf = (field: RegisterField) => WIDTHS[field] ?? DEFAULT_WIDTH;
/** The checkbox column (the grid's) and the card's 1 px border on each side. */
const CHECKBOX_COL_PX = 48, // the sketch's "Celle / Velg"; the grid's own is 50
  CARD_BORDERS_PX = 2;
/**
 * The page is never narrower than this, so the toolbar (search, five chips, Velg kolonner)
 * fits on one line even when few columns are shown.
 */
const MIN_PAGE_PX = 1080;

/** A row's name for selection: the registration number. Module level, so stable. */
const rowTitle = (r: RegisterRow) => r.registrationNumber;
const GRID_SLOTS: Props['slotProps'] = {
  dataGrid: {
    checkboxSelection: true,
    // The sketch's row heights: 40 px header, 44 px rows.
    columnHeaderHeight: 40,
    rowHeight: 44,
    // Fixed widths instead of the collection's equal shares, set once as the grid mounts.
    initialState: {
      columns: {
        dimensions: {
          __check__: { width: CHECKBOX_COL_PX, minWidth: CHECKBOX_COL_PX, flex: 0 },
          ...Object.fromEntries(
            // minWidth lowered too: the collection's 120 px floor would widen the narrow ones.
            ALL_COLUMNS.map(c => [c.field, { width: widthOf(c.field), minWidth: 60, flex: 0 }])
          ),
        },
      },
    },
  },
};
/** The sketch's sort: Reg.nr., ascending, marked in its header. */
const INITIAL_QUERY: CollectionQuery = {
  ...defaultCollectionQuery,
  sort: { field: 'registrationNumber', dir: 'asc' },
};

type View = 'vehicles' | 'fleets' | 'contractual';
/** The switch's views; the vehicle count is the page's own rows (0 while empty or loading). */
const views = (vehicles: number): { value: View; label: string; count: number }[] => [
  { value: 'vehicles', label: 'Kjøretøy', count: vehicles },
  { value: 'fleets', label: 'Flåter', count: REGISTER_COUNTS.fleets },
  { value: 'contractual', label: 'Kontraktskjøretøy', count: REGISTER_COUNTS.contractual },
];

/** "Flere filtre": the chip after the named ones, with filters the sketch keeps folded. */
const NO_FLEET = 'Uten flåte';
const MORE = { key: 'more', label: 'Flere filtre', options: [NO_FLEET] } as const;
/** Every chip over the table, in order. */
const CHIPS = [...REGISTER_FILTERS, MORE];

type Filters = Record<RegisterFilterKey | 'more', string[]>;
const NO_FILTERS: Filters = { fleet: [], model: [], transportMode: [], owner: [], more: [] };

/** Rows that pass every chip (OR within a chip, AND across) and hold the search text. */
const applyFilters = (rows: RegisterRow[], filters: Filters, search: string) => {
  const needle = search.trim().toLowerCase();
  return rows.filter(r => {
    for (const f of REGISTER_FILTERS) {
      const picked = filters[f.key];
      if (picked.length && !filterValues(r, f.key).some(v => picked.includes(v))) return false;
    }
    if (filters.more.includes(NO_FLEET) && r.fleets.length > 0) return false;
    if (!needle) return true;
    // Fleet names too: users search for what they see in the table.
    return [
      r.id,
      r.registrationNumber,
      r.operationalNumber,
      r.model.name,
      r.model.id,
      ...r.fleetList,
    ].some(v => v.toLowerCase().includes(needle));
  });
};

// The sketch's look over hathor's components, for this page only.
const PAGE_SX = {
  color: P.text,
  // CollectionShell's column: 20 px from the title block to the segmented control.
  '& > div': { gap: '20px' },
  '& h1': { fontSize: 28, lineHeight: '41px', fontWeight: 600, color: P.text },
  '& [data-testid="collection-subtitle"]': {
    color: P.textSubdued,
    fontSize: 14,
    fontWeight: 400,
    lineHeight: '20px',
    mt: '4px',
  },
  '& .MuiButton-root': { px: '18px' },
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
  '& .MuiDataGrid-cell, & .MuiDataGrid-columnHeader': { px: '12px' },
  '& .MuiDataGrid-cell': { fontWeight: 500 },
  // The sketch's checkbox: a 20 px box, 2 px kant-sterk border, ticked in primær.
  '& .MuiDataGrid-root .MuiCheckbox-root': {
    color: P.borderStrong,
    '&.Mui-checked, &.MuiCheckbox-indeterminate': { color: P.text },
    '& svg': { fontSize: 20 },
  },
} as const;

const SEGMENT_SX = {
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
    color: P.textSubdued,
  },
  '& .MuiToggleButton-root.Mui-selected': {
    color: P.text,
    fontWeight: 600,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
  },
} as const;

export interface RegisterLandingProps {
  rows: RegisterRow[];
  loading?: boolean;
  error?: string | null;
}

/**
 * The register landing page: title, actions, the Kjøretøy / Flåter / Kontraktskjøretøy
 * switch, search, filter chips and "Velg kolonner" over hathor's grid and pager. Only the
 * Kjøretøy view is built; the other two say so.
 *
 * @param {RegisterLandingProps} props rows and load state
 * @returns {JSX.Element} the page
 */
export function RegisterLanding({ rows, loading = false, error = null }: RegisterLandingProps) {
  const labels = useCollectionLabels();
  const [view, setView] = useState<View>('vehicles');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [visible, setVisible] = useState<string[]>(DEFAULT_VISIBLE);
  const [query, setQuery] = useState<CollectionQuery>(INITIAL_QUERY);
  // A new search or filter starts on the first page, not on a later one clamped to the end.
  const toFirstPage = () => setQuery(q => (q.page === 0 ? q : { ...q, page: 0 }));

  const shownRows = useMemo(() => applyFilters(rows, filters, search), [rows, filters, search]);
  const columns = useMemo(
    () => ALL_COLUMNS.filter((c, i) => i < FIXED.length || visible.includes(c.field)),
    [visible]
  );
  // The table as wide as its columns: on a wide screen the card ends where the last column
  // does, and the page (title, toolbar) ends with it, instead of an empty strip on the right.
  const tableWidth = useMemo(
    () => CHECKBOX_COL_PX + CARD_BORDERS_PX + columns.reduce((sum, c) => sum + widthOf(c.field), 0),
    [columns]
  );
  const pageSx = useMemo(
    () => [
      PAGE_SX,
      {
        maxWidth: Math.max(tableWidth, MIN_PAGE_PX),
        // Centred on the whole screen, not just the room beside the side navigation: the left
        // margin puts the page's middle at the screen's middle, and is never below 0, so where
        // the side navigation is in the way the page moves right just enough to clear it.
        // A fixed margin (not auto) keeps it filling the room up to maxWidth on a narrow screen.
        ml: `max(0px, calc((100vw - ${Math.max(tableWidth, MIN_PAGE_PX)}px) / 2 - var(--nav-rail-width, 0px) - var(--page-inline-pad, 0px)))`,
        '& .MuiDataGrid-root': { maxWidth: tableWidth },
      },
    ],
    [tableWidth]
  );

  const actions = (
    <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
      <Button variant="outlined">Importer</Button>
      <Button variant="outlined">Ny flåte</Button>
      <Button variant="contained" disableElevation>
        Registrer kjøretøy
      </Button>
    </Stack>
  );

  return (
    <Box sx={pageSx}>
      <CollectionShell
        titleKey={TITLE_KEY}
        subtitle={`${rows.length} kjøretøy du har tilgang til`}
        loading={loading}
        error={error}
        actions={actions}
        empty={
          rows.length === 0 ? (
            <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
              <Typography sx={{ color: P.textSubdued }}>
                Du har ingen kjøretøy i registeret ennå. Registrer det første, eller importer en
                liste fra Autosys.
              </Typography>
              {actions}
            </Stack>
          ) : undefined
        }
      >
        <Stack sx={{ gap: '20px', flexGrow: 1, minHeight: 0 }}>
          <Box>
            <ToggleButtonGroup
              exclusive
              value={view}
              onChange={(_e, next: View | null) => next && setView(next)}
              aria-label="Vis i registeret"
              sx={SEGMENT_SX}
            >
              {views(rows.length).map(v => (
                <ToggleButton key={v.value} value={v.value}>
                  {v.label}
                  <Box
                    component="span"
                    sx={{ ml: '6px', color: P.textSubdued, fontSize: 12, fontWeight: 500 }}
                  >
                    {v.count}
                  </Box>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
          {view === 'vehicles' ? (
            <>
              <Stack
                direction="row"
                sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}
                role="search"
              >
                <TextField
                  variant="filled"
                  size="small"
                  label="Søk på NMR-ID, reg.nr. eller modell"
                  value={search}
                  onChange={e => {
                    setSearch(e.target.value);
                    toFirstPage();
                  }}
                  // The sketch keeps the label small at the top, empty or not.
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ width: { xs: '100%', sm: 260 }, mr: 2.5 }}
                />
                {CHIPS.map(f => (
                  <FilterChip
                    key={f.key}
                    label={f.label}
                    options={f.options}
                    selected={filters[f.key]}
                    onChange={next => {
                      setFilters(prev => ({ ...prev, [f.key]: next }));
                      toFirstPage();
                    }}
                  />
                ))}
                <Box sx={{ flexGrow: 1 }} />
                <ColumnPicker
                  fixed={FIXED}
                  groups={GROUPS}
                  visible={visible}
                  defaults={DEFAULT_VISIBLE}
                  onChange={setVisible}
                />
              </Stack>
              <Collection
                // A new column set remounts the grid: its widths come from `initialState`, read
                // only on mount. Sort and page are in `query`, so they stay.
                key={visible.join()}
                rows={shownRows}
                columns={columns}
                labels={labels}
                tools={false}
                rowTitle={rowTitle}
                slotProps={GRID_SLOTS}
                query={query}
                onQueryChange={setQuery}
              />
            </>
          ) : (
            <Typography sx={{ color: P.textSubdued }}>
              {view === 'fleets' ? 'Flåter' : 'Kontraktskjøretøy'} er ikke med i denne prototypen
              ennå.
            </Typography>
          )}
        </Stack>
      </CollectionShell>
    </Box>
  );
}
