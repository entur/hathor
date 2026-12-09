/**
 * One view of the register (Kjøretøy, Flåter, Kontraktskjøretøy): the sketch's toolbar —
 * search, filter chips, "Velg kolonner" — over hathor's collection (grid, sort, pager), with
 * the sketch's column widths. Each view hands in a {@link RegisterViewConfig}; this owns the
 * search, filter, column and paging state, and filters and searches the rows itself before the
 * collection sees them (the collection's own tools are off).
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Stack,
  InputAdornment,
  TextField,
  Typography,
  useMediaQuery,
  type Theme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import type { GridRowSelectionModel, NoRowsOverlayPropsOverrides } from '@mui/x-data-grid';
import {
  defaultCollectionQuery,
  type CollectionQuery,
  type EntityCollection,
  type EntityCollectionProps,
  type FieldEntry,
} from '../collection/index.ts';
import { useCollectionLabels } from '../../hooks/useCollectionLabels.ts';
import { ColumnPicker, type PickerColumn, type PickerGroup } from './ColumnPicker.tsx';
import { FilterChip, type FilterOption } from './FilterChip.tsx';
import { P } from './registerStyle.ts';
import { SMALL_BUTTON_SX } from './panelStyle.ts';
import { useMeasuredWidth } from './useMeasuredWidth.ts';

const asIs = (px: number) => px;

/** The selection bar the page drew for the ticked rows, for the grid's toolbar to show. */
const BarContext = createContext<ReactNode>(null);

/**
 * The grid's toolbar slot: the selection bar, in the grid's card above the header. Its own
 * border and corners are the grid card's here.
 *
 * @returns {JSX.Element} the bar
 */
function SelectionToolbar() {
  const bar = useContext(BarContext);
  return (
    <Box
      sx={{
        '& > [role="region"]': {
          border: 0,
          borderBottom: `1px solid ${P.border}`,
          borderRadius: 0,
        },
      }}
    >
      {bar}
    </Box>
  );
}

/** A filter chip: its choices, and the values a row has for it (OR within, AND across). */
export interface RegisterFilter<R> {
  key: string;
  label: string;
  /** The choices; a function when their labels are translated, so they follow the current
   *  language. A choice's value is kept in the address and matched against `values`, so it is
   *  a stable key (an enum member), never a translated text; only its label is translated. */
  options: readonly FilterOption[] | (() => readonly FilterOption[]);
  values: (row: R) => readonly string[];
}

/** Everything that makes one view of the register. Keep it at module level: stable. */
export interface RegisterViewConfig<R, K extends string> {
  Collection: EntityCollection<K>;
  /** Every column, in the sketch's order; the first `fixed` ones are always shown. */
  columns: FieldEntry<K, R>[];
  fixed: number;
  /** The column panel's groups (sketch 01c); the fixed columns head the panel by themselves. */
  groups: { label: string; columns: K[] }[];
  /** Shown before anyone picks; every column when left out. */
  defaults?: K[];
  /** The sketch's widths in px; a column it doesn't size gets 140. */
  /** Narrower room than the sketch's (the side navigation beside it): the columns share it in
   *  the sketch's proportions, down to these widths, and their text wraps to a second line,
   *  so every column stays in view. Left out: the sketch's fixed widths. */
  minWidths?: Partial<Record<K, number>>;
  /** With minWidths: cells wrap to more lines and a row grows to hold them (long names,
   *  agreements). Left out: one line per row at the sketch's height (short values). */
  wrapCells?: boolean;
  /** With wrapCells: the cells hold more than one line (a name with its id under it), so rows
   *  grow to hold them also with the panel open, when the shared room (minWidths) is off. */
  multiline?: boolean;
  widths: Partial<Record<K, number>>;
  /** A checkbox column (row selection), as the Kjøretøy view has. */
  selectable: boolean;
  rowHeight: number;
  /** The cells' text weight: Medium in Kjøretøy (sketch 01), Regular in Flåter and
   *  Kontraktskjøretøy (sketches 02, 17), where only the name is Medium. */
  cellWeight: 400 | 500;
  /** Number columns drawn left-aligned, header and sort arrow too, where the number reads
   *  as text with a varying unit ("30 kontraktskjøretøy", "22 kjøretøy"). Sort stays numeric. */
  alignLeft?: K[];
  initialSort?: CollectionQuery['sort'];
  searchLabel: string;
  /** What the search looks in, under the field (WCAG 3.3.2). */
  searchHint: string;
  /** What the view lists, for the no-hits text: "Ingen kjøretøy passer søket …". */
  noun: string;
  /** The texts a search matches in a row. */
  searchText: (row: R) => readonly string[];
  filters: readonly RegisterFilter<R>[];
  rowTitle: (row: R) => string;
  /** A line under the table, inside the view (sketch: "«Koblet til» viser …"). */
  footnote?: ReactNode;
  /** While the details panel is open (sketch 10). `hides`: the columns that may step aside to
   *  make room, first to go first, and only as many as the room needs; a filter on a hidden
   *  column steps aside with it. `grows`: the column that fills what room is left. `widths`:
   *  widths that differ then. The reader's own column choice is kept for when it closes. */
  panel?: { hides: K[]; grows?: K; widths?: Partial<Record<K, number>> };
}

const DEFAULT_WIDTH = 140;
const widthOf = <K extends string>(widths: Partial<Record<K, number>>, key: K) =>
  widths[key] ?? DEFAULT_WIDTH;
/** The sketch's checkbox column ("Celle / Velg"); the grid's own is 50. */
const CHECKBOX_COL_PX = 48;
/** The card's 1 px border on each side. */
const CARD_BORDERS_PX = 2;
/** The header row (sketch: 40 px), and the room the collection keeps for its rows. */
const HEADER_PX = 40,
  ROWS_MIN_PX = 240;
const NO_SELECTION: GridRowSelectionModel = { type: 'include', ids: new Set() };
/** The footnote's text, under the pager or inside the card. */
const FOOTNOTE_SX = { fontSize: 13, lineHeight: '19px', color: P.textSubdued } as const;
/** The open row's class (`getRowClassName`). */
const ROW_OPEN = 'register-row-open';

// The no-rows overlay's own props, MUI's way to type them (slotProps.noRowsOverlay).
declare module '@mui/x-data-grid' {
  interface NoRowsOverlayPropsOverrides {
    /** What found nothing (always given here). */
    text?: string;
    /** Clears the search and the filters; left out when neither is in use. */
    onClear?: () => void;
  }
}
type NoHitsProps = NoRowsOverlayPropsOverrides;

/**
 * The grid's no-rows overlay: which search or filter found nothing, and the way back
 * (Klarspråk; Nielsen #9). The pager's status line says the same text to a screen reader.
 */
function NoHits({ text, onClear }: NoHitsProps) {
  const { t } = useTranslation();
  return (
    <Stack sx={{ height: '100%', alignItems: 'center', justifyContent: 'center', gap: 1.5, px: 2 }}>
      <Typography sx={{ fontSize: 14, color: P.text, textAlign: 'center' }}>{text}</Typography>
      {onClear && (
        <Button variant="outlined" size="small" sx={SMALL_BUTTON_SX} onClick={onClear}>
          {t('register.table.reset')}
        </Button>
      )}
    </Stack>
  );
}

export interface RegisterTableProps<R, K extends string> {
  config: RegisterViewConfig<R, K>;
  rows: readonly R[];
  /** Rows open a details panel: which row is open, and how a click opens one. */
  open?: { isOpen: (row: R) => boolean; onOpen: (row: R) => void };
  /** The details panel is open beside the table: make room (`config.panel`). */
  panelOpen?: boolean;
  /** The filters, held by the page (in the address) instead of here: a link can set them,
   *  and a shared link keeps them. Left out: the table holds its own. */
  filters?: Record<string, string[]>;
  onFiltersChange?: (next: Record<string, string[]>) => void;
  /** Ticked rows get a bar over the table (sketch 12), drawn by the page, which knows what
   *  can be done to them. `rowId` is the id the grid keys the row by. */
  selection?: {
    rowId: (row: R) => string;
    bar: (
      selected: readonly R[],
      clear: () => void,
      onlyTicked: { on: boolean; toggle: () => void }
    ) => ReactNode;
    /** Ticked from the start (a story's starting point). */
    initial?: readonly string[];
  };
}

/**
 * The view's toolbar, grid and footnote.
 *
 * @param {RegisterTableProps} props the view's config, its rows and the width callback
 * @returns {JSX.Element} the view
 */
export function RegisterTable<R, K extends string>({
  config,
  rows,
  open,
  panelOpen = false,
  selection: selectable,
  filters: givenFilters,
  onFiltersChange,
}: RegisterTableProps<R, K>) {
  const { t, i18n } = useTranslation();
  const labels = useCollectionLabels();
  const [search, setSearch] = useState('');
  const searchInput = useRef<HTMLInputElement>(null);
  const [ownFilters, setOwnFilters] = useState<Record<string, string[]>>({});
  const filters = givenFilters ?? ownFilters;
  const setFilters = onFiltersChange ?? setOwnFilters;
  const defaults = useMemo(
    () => config.defaults ?? config.columns.slice(config.fixed).map(c => c.field),
    [config]
  );
  const [visible, setVisible] = useState<string[]>(defaults);
  // Kept here, not in the grid: a new column set remounts the grid (below), and the ticked
  // rows must survive it.
  const [selection, setSelection] = useState<GridRowSelectionModel>(() =>
    selectable?.initial?.length
      ? { type: 'include', ids: new Set(selectable.initial) }
      : NO_SELECTION
  );
  // "Vis bare valgte": the list narrowed to the ticked rows, until none are ticked.
  const [onlyTicked, setOnlyTicked] = useState(false);
  const isTicked = useCallback(
    (r: R) =>
      Boolean(selectable) &&
      selection.ids.has(selectable!.rowId(r)) === (selection.type === 'include'),
    [selectable, selection]
  );
  const anyTicked = selection.type === 'exclude' || selection.ids.size > 0;
  const onlyTickedOn = onlyTicked && anyTicked;
  // A phone: the filter chips behind one "Filtre" button, so the list starts higher up.
  const phone = useMediaQuery((t: Theme) => t.breakpoints.down('sm'));
  const [filtersShown, setFiltersShown] = useState(false);
  const [query, setQuery] = useState<CollectionQuery>(() => ({
    ...defaultCollectionQuery,
    sort: config.initialSort ?? null,
  }));
  // A new search or filter starts on the first page, not on a later one clamped to the end.
  const toFirstPage = () => setQuery(q => (q.page === 0 ? q : { ...q, page: 0 }));

  // The column panel's lists, worked out once per view.
  const { fixed, groups } = useMemo(() => {
    const columnLabels = new Map(config.columns.map(c => [c.field, c.label ?? c.field]));
    const pick = (keys: readonly K[]): PickerColumn[] =>
      keys.map(key => ({ key, label: columnLabels.get(key) ?? key }));
    return {
      fixed: pick(config.columns.slice(0, config.fixed).map(c => c.field)),
      groups: config.groups.map<PickerGroup>(g => ({ label: g.label, columns: pick(g.columns) })),
    };
  }, [config]);

  const shownRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter(r => {
      if (onlyTickedOn && !isTicked(r)) return false;
      for (const f of config.filters) {
        const picked = filters[f.key] ?? [];
        if (picked.length && !f.values(r).some(v => picked.includes(v))) return false;
      }
      return !needle || config.searchText(r).some(t => t.toLowerCase().includes(needle));
    });
  }, [rows, filters, search, config, onlyTickedOn, isTicked]);

  // Nothing found: name the search or the filters that found nothing. With neither, the
  // collection's own empty text.
  const term = search.trim();
  const filterCount = Object.values(filters).reduce((n, picked) => n + picked.length, 0);
  const filtered = filterCount > 0;
  const noHits =
    term && filtered
      ? t('register.table.noHitsBoth', { noun: config.noun, term })
      : term
        ? t('register.table.noHitsSearch', { noun: config.noun, term })
        : filtered
          ? t('register.table.noHitsFilters', { noun: config.noun })
          : null;
  // The button goes as the rows come back: focus goes to the search, where the reset began.
  const reset = useCallback(() => {
    setSearch('');
    setFilters({});
    setQuery(q => (q.page === 0 ? q : { ...q, page: 0 }));
    searchInput.current?.focus();
  }, [setFilters]);
  const viewLabels = useMemo(
    () => (noHits ? { ...labels, empty: noHits } : labels),
    [labels, noHits]
  );

  // The room the view has, so the panel hides only the columns that do not fit.
  const root = useRef<HTMLDivElement>(null);
  const roomPx = useMeasuredWidth(root, asIs);

  const widths = useMemo(
    () => (panelOpen ? { ...config.widths, ...config.panel?.widths } : config.widths),
    [panelOpen, config]
  );
  const chosen = useMemo(
    () => config.columns.filter((c, i) => i < config.fixed || visible.includes(c.field)),
    [config, visible]
  );
  const extraPx = (config.selectable ? CHECKBOX_COL_PX : 0) + CARD_BORDERS_PX;
  // With the panel open, the columns in `panel.hides` step aside one by one until the rest fit:
  // as the sketch at 1440 px, more columns on a wider screen, never an empty strip.
  const panelHides = useMemo(() => {
    if (!panelOpen) return [];
    let width = extraPx + chosen.reduce((sum, c) => sum + widthOf(widths, c.field), 0);
    const hidden: K[] = [];
    for (const key of config.panel?.hides ?? []) {
      if (width <= roomPx) break;
      if (!chosen.some(c => c.field === key)) continue;
      hidden.push(key);
      width -= widthOf(widths, key);
    }
    return hidden;
  }, [panelOpen, chosen, widths, roomPx, extraPx, config]);
  const columns = useMemo(
    () => chosen.filter(c => !panelHides.includes(c.field)),
    [chosen, panelHides]
  );
  const grows = panelOpen ? config.panel?.grows : undefined;
  // Shared room (minWidths) only with the panel shut: open, the panel's own rule decides
  // which columns step aside, by their fixed widths.
  const minWidths = panelOpen ? undefined : config.minWidths;
  // Cells wrap and rows grow: in the shared room, or always for cells of more than one line.
  const wraps = Boolean(config.wrapCells && (minWidths || config.multiline));
  // Said in the card's last row, so no one wonders where the columns went (sketch 02b, 17b).
  // In the table's column order, as the sketch says them (Motpart og Koblet til).
  const hiddenLabels = config.columns
    .filter(c => panelHides.includes(c.field))
    .map(c => c.label ?? c.field);
  const hiddenNote = hiddenLabels.length
    ? t('register.table.hidden', {
        count: hiddenLabels.length,
        columns: new Intl.ListFormat(i18n.language, { type: 'conjunction' }).format(hiddenLabels),
      })
    : null;
  // The card's last row: what is hidden while the panel is open, the view's footnote otherwise.
  const footnote = hiddenNote ?? config.footnote;

  const gridSlots = useMemo<EntityCollectionProps<R, K>['slotProps']>(
    () => ({
      dataGrid: {
        checkboxSelection: config.selectable,
        // The checkboxes' names in the page's language, not the grid's English (WCAG 3.1.2).
        // The collection's own grid is English for every page: a question for the shared
        // GridView, not fixed here.
        localeText: {
          checkboxSelectionHeaderName: t('register.table.select'),
          checkboxSelectionSelectAllRows: t('register.table.selectAll'),
          checkboxSelectionUnselectAllRows: t('register.table.unselectAll'),
          checkboxSelectionSelectRow: t('register.table.selectRow'),
          checkboxSelectionUnselectRow: t('register.table.unselectRow'),
        },
        columnHeaderHeight: HEADER_PX,
        rowHeight: config.rowHeight,
        // Wrapping columns: a row as tall as its text needs, never cut, the sketch's height at least.
        ...(wraps && { getRowHeight: () => 'auto' as const }),
        ...(open && {
          // The open row: a bar on its left edge, not the checked rows' fill, so "open" and
          // "selected" never look alike. The row's button says it in words (aria-expanded).
          getRowClassName: p => (open.isOpen((p.row as { entity: R }).entity) ? ROW_OPEN : ''),
          // A click anywhere on the row opens it too, a shortcut for the mouse; the button and
          // the checkbox keep their own clicks.
          onCellClick: (p, e) => {
            if (p.field === '__check__') return;
            if ((e.target as HTMLElement).closest('button, a, input')) return;
            open.onOpen((p.row as { entity: R }).entity);
          },
        }),
        // Fixed widths instead of the collection's equal shares, read once as the grid mounts
        // (a new column set remounts it, below). minWidth lowered too: the collection's 120 px
        // floor would widen the narrow ones.
        initialState: {
          columns: {
            dimensions: {
              __check__: { width: CHECKBOX_COL_PX, minWidth: CHECKBOX_COL_PX, flex: 0 },
              ...Object.fromEntries(
                config.columns.map(c => [
                  c.field,
                  // The growing column fills the room left beside the panel, no narrower than set.
                  c.field === grows
                    ? {
                        width: widthOf(widths, c.field),
                        minWidth: widthOf(widths, c.field),
                        flex: 1,
                      }
                    : minWidths
                      ? {
                          width: widthOf(widths, c.field),
                          minWidth: minWidths[c.field] ?? 60,
                          flex: widthOf(widths, c.field),
                        }
                      : { width: widthOf(widths, c.field), minWidth: 60, flex: 0 },
                ])
              ),
            },
          },
        },
      },
    }),
    [config, widths, open, grows, minWidths, t]
  );
  // The ticked rows that are shown ("exclude": all but those ids, as the header checkbox
  // ticks). Not the ones a search or filter hides: an action must not reach rows nobody sees.
  // Cheap at the prototype's size, so not memoised.
  const selected = selectable ? shownRows.filter(isTicked) : [];
  const barShown = selected.length > 0;
  // The selection rides along with the grid's other props, so it survives a remount.
  const slots = useMemo<EntityCollectionProps<R, K>['slotProps']>(
    () => ({
      dataGrid: {
        ...gridSlots?.dataGrid,
        rowSelectionModel: selection,
        onRowSelectionModelChange: setSelection,
        // The selection bar is the grid's own toolbar, above its header: part of the grid, in
        // its reading order, and nothing covered. It is drawn from `BarContext`, so a new bar
        // does not hand the grid new props.
        slots: { noRowsOverlay: NoHits, toolbar: SelectionToolbar },
        showToolbar: barShown,
        slotProps: {
          noRowsOverlay: {
            text: noHits ?? labels.empty,
            onClear: noHits ? reset : undefined,
          },
        },
      },
    }),
    [gridSlots, selection, barShown, noHits, labels.empty, reset]
  );
  const bar =
    selectable && selected.length > 0
      ? selectable.bar(
          selected,
          () => {
            setSelection(NO_SELECTION);
            setOnlyTicked(false);
          },
          {
            on: onlyTickedOn,
            toggle: () => {
              setOnlyTicked(!onlyTickedOn);
              toFirstPage();
            },
          }
        )
      : null;

  // Number columns read as text (alignLeft): header, arrow and cell to the left.
  const alignSx = useMemo(
    () =>
      Object.fromEntries(
        // Separate selectors, not one `:is(a, b)`: emotion splits a selector at every comma.
        (config.alignLeft ?? []).flatMap(field => {
          const header = `& .MuiDataGrid-columnHeader[data-field="${field}"]`;
          return [
            [`${header} .MuiDataGrid-columnHeaderDraggableContainer`, { flexDirection: 'row' }],
            [`${header} .MuiDataGrid-columnHeaderTitleContainer`, { flexDirection: 'row' }],
            [
              `& .MuiDataGrid-cell[data-field="${field}"]`,
              { justifyContent: 'flex-start', textAlign: 'left' },
            ],
          ];
        })
      ),
    [config]
  );
  const { Collection } = config;
  // The collection keeps 240 px for its rows (a header and about three rows), so a short
  // screen scrolls the page instead. With fewer rows that left white under the last one;
  // here the room is what the rows need, up to that.
  const onPage = Math.min(shownRows.length, query.pageSize);
  const rowsMinPx =
    onPage === 0
      ? ROWS_MIN_PX
      : Math.min(ROWS_MIN_PX, HEADER_PX + onPage * config.rowHeight + CARD_BORDERS_PX);

  // Everything on one page (sketches 02, 17: a handful of rows): no pager, and the footnote
  // closes the table card from inside, as the sketch. Across pages the pager is needed, and
  // the footnote goes under it.
  const onePage = shownRows.length <= query.pageSize;
  const footInCard = Boolean(footnote) && onePage;

  return (
    <Stack ref={root} sx={{ gap: '20px', flexGrow: 1, minHeight: 0 }}>
      <Stack
        direction="row"
        role="search"
        sx={{
          gap: 1,
          // Lined up on the field, not on the field and its hint: the 32 px chips 8 px down
          // to centre on its 48 px; Velg kolonner is as tall as the field.
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          '& > .MuiButtonBase-root:not(.MuiButton-root)': { mt: '8px' },
        }}
      >
        <TextField
          variant="filled"
          size="small"
          label={config.searchLabel}
          helperText={config.searchHint}
          value={search}
          inputRef={searchInput}
          onChange={e => {
            setSearch(e.target.value);
            toFirstPage();
          }}
          // The sketch keeps the label small at the top, empty or not, after the search icon.
          slotProps={{
            inputLabel: { shrink: true, sx: { left: 32 } },
            input: {
              startAdornment: (
                // Centred in the field, as the sketch; the filled field would set it on the text's line.
                <InputAdornment position="start" sx={{ mt: '0 !important' }}>
                  <SearchIcon aria-hidden sx={{ color: P.text }} />
                </InputAdornment>
              ),
            },
          }}
          // 8 + 12 = 20 px to the first chip, as the sketch (its 4 px 'Luft' and two gaps).
          sx={{ width: { xs: '100%', sm: 260 }, mr: 1.5 }}
        />
        {phone && config.filters.length > 0 && (
          // A disclosure button: aria-expanded says whether the chips are shown (Aksel, GOV.UK
          // Details). The count says filters are in use while the chips are hidden.
          <Button
            variant="outlined"
            size="small"
            aria-expanded={filtersShown}
            onClick={() => setFiltersShown(s => !s)}
            sx={{ ...SMALL_BUTTON_SX, mt: '8px' }}
          >
            {filterCount
              ? t('register.table.filtersCount', { count: filterCount })
              : t('register.table.filters')}
          </Button>
        )}
        {(!phone || filtersShown) &&
          config.filters
            // A filter in use stays, even when its column has stepped aside for the panel.
            .filter(f => !panelHides.includes(f.key as K) || filters[f.key]?.length)
            .map(f => (
              <FilterChip
                key={f.key}
                label={f.label}
                options={typeof f.options === 'function' ? f.options() : f.options}
                selected={filters[f.key] ?? []}
                onChange={next => {
                  setFilters({ ...filters, [f.key]: next });
                  toFirstPage();
                }}
              />
            ))}
        <Box sx={{ flexGrow: 1 }} />
        <ColumnPicker
          fixed={fixed}
          groups={groups}
          visible={visible}
          defaults={defaults}
          onChange={setVisible}
        />
      </Stack>
      <Box
        sx={{
          // Content-high, but never higher than what is left of the page: a long list scrolls
          // its rows between the toolbar and the pager, which stays at the bottom, and a short
          // one ends at its last row.
          display: 'flex',
          flexDirection: 'column',
          flex: '0 1 auto',
          minHeight: 0,
          '& [data-testid="collection-rows"]': { minHeight: rowsMinPx },
          '& .MuiDataGrid-root .MuiDataGrid-cell': {
            fontWeight: config.cellWeight,
            // Shrunk columns wrap instead of cutting the text (minWidths).
            // Centred in the row as before, now that a line is 20 px, not the row's height.
            ...(wraps && {
              whiteSpace: 'normal',
              lineHeight: '20px',
              display: 'flex',
              alignItems: 'center',
              minHeight: config.rowHeight,
              py: '8px',
            }),
          },
          // A click anywhere on the row opens it (onCellClick): the hand says so.
          ...(open && { '& .MuiDataGrid-row': { cursor: 'pointer' } }),
          [`& .MuiDataGrid-row.${ROW_OPEN}`]: {
            bgcolor: P.muted,
            boxShadow: `inset 4px 0 0 ${P.text}`,
          },
          // Ticked rows in primær-svak, as the sketch and the bar above them, not the grid's
          // pale default. After the open row's rule: open and ticked keeps this fill and the bar.
          '& .MuiDataGrid-root .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-root .MuiDataGrid-row.Mui-selected:hover':
            { bgcolor: P.primaryWeak },
          // Subdued text (Ingen flåte) is 4.1:1 on that fill: in a ticked row it takes the text's
          // own colour (WCAG 1.4.3).
          '& .MuiDataGrid-root .MuiDataGrid-row.Mui-selected .MuiTypography-root': {
            color: P.text,
          },
          ...alignSx,
          ...(onePage && { [`& nav[aria-label="${labels.pagination}"]`]: { display: 'none' } }),
          // The class twice: the page's card rule (PAGE_SX) is as specific and is inserted
          // again, later, each time the page's width changes; this must win regardless of order.
          '& .MuiDataGrid-root.MuiDataGrid-root': {
            // The card goes on below the grid: square bottom corners, no bottom border.
            ...(footInCard && {
              borderBottom: 0,
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
            }),
          },
        }}
      >
        <BarContext.Provider value={bar}>
          <Collection
            // A new column set remounts the grid: its widths come from `initialState`, read only
            // on mount. Sort and page are in `query`, so they stay.
            key={`${panelOpen}:${columns.map(c => c.field).join()}`}
            rows={shownRows}
            columns={columns}
            labels={viewLabels}
            tools={false}
            rowTitle={config.rowTitle}
            slotProps={slots}
            query={query}
            onQueryChange={setQuery}
          />
        </BarContext.Provider>
        {footnote &&
          (footInCard ? (
            // The card's last row (sketch: inside the card, under the rows' own line).
            <Typography
              sx={{
                ...FOOTNOTE_SX,
                bgcolor: P.surface,
                px: 2,
                py: '12px',
                border: `1px solid ${P.borderLight}`,
                // The rows' own line between the last row and the note, as the sketch.
                borderTopColor: P.border,
                borderRadius: `0 0 ${P.controlRadius}px ${P.controlRadius}px`,
              }}
            >
              {footnote}
            </Typography>
          ) : (
            <Typography sx={{ ...FOOTNOTE_SX, mt: 1.5 }}>{footnote}</Typography>
          ))}
      </Box>
    </Stack>
  );
}
