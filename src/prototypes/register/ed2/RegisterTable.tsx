/**
 * One view of the register (Kjøretøy, Flåter, Kontraktskjøretøy): the sketch's toolbar —
 * search, filter chips, "Velg kolonner" — over hathor's collection (grid, sort, pager), with
 * the sketch's column widths. Each view hands in a {@link RegisterViewConfig}; this owns the
 * search, filter, column and paging state, and filters and searches the rows itself before the
 * collection sees them (the collection's own tools are off).
 */
import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { Box, Stack, TextField, Typography } from '@mui/material';
import type { GridRowSelectionModel } from '@mui/x-data-grid';
import {
  defaultCollectionQuery,
  type CollectionQuery,
  type EntityCollection,
  type EntityCollectionProps,
  type FieldEntry,
} from '../../../components/collection/index.ts';
import { useCollectionLabels } from '../../../hooks/useCollectionLabels.ts';
import { ColumnPicker, type PickerColumn, type PickerGroup } from './ColumnPicker.tsx';
import { FilterChip } from './FilterChip.tsx';
import { P } from '../registerStyle.ts';

/** A filter chip: its choices, and the values a row has for it (OR within, AND across). */
export interface RegisterFilter<R> {
  key: string;
  label: string;
  /** The choices; a function when they are translated, so they follow the current language. */
  options: readonly string[] | (() => readonly string[]);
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
  /** The texts a search matches in a row. */
  searchText: (row: R) => readonly string[];
  filters: readonly RegisterFilter<R>[];
  rowTitle: (row: R) => string;
  /** A line under the table, inside the view (sketch: "«Koblet til» viser …"). */
  footnote?: ReactNode;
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

export interface RegisterTableProps<R, K extends string> {
  config: RegisterViewConfig<R, K>;
  rows: readonly R[];
  /** The table's width, so the page can match it (and centre). */
  onWidth: (px: number) => void;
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
  onWidth,
}: RegisterTableProps<R, K>) {
  const labels = useCollectionLabels();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const defaults = useMemo(
    () => config.defaults ?? config.columns.slice(config.fixed).map(c => c.field),
    [config]
  );
  const [visible, setVisible] = useState<string[]>(defaults);
  // Kept here, not in the grid: a new column set remounts the grid (below), and the ticked
  // rows must survive it.
  const [selection, setSelection] = useState<GridRowSelectionModel>(NO_SELECTION);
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
      for (const f of config.filters) {
        const picked = filters[f.key] ?? [];
        if (picked.length && !f.values(r).some(v => picked.includes(v))) return false;
      }
      return !needle || config.searchText(r).some(t => t.toLowerCase().includes(needle));
    });
  }, [rows, filters, search, config]);

  const columns = useMemo(
    () => config.columns.filter((c, i) => i < config.fixed || visible.includes(c.field)),
    [config, visible]
  );
  // The table as wide as its columns: on a wide screen the card ends where the last column
  // does, instead of an empty strip on the right.
  const tableWidth =
    (config.selectable ? CHECKBOX_COL_PX : 0) +
    CARD_BORDERS_PX +
    columns.reduce((sum, c) => sum + widthOf(config.widths, c.field), 0);
  useLayoutEffect(() => onWidth(tableWidth), [onWidth, tableWidth]);

  const gridSlots = useMemo<EntityCollectionProps<R, K>['slotProps']>(
    () => ({
      dataGrid: {
        checkboxSelection: config.selectable,
        columnHeaderHeight: HEADER_PX,
        rowHeight: config.rowHeight,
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
                  { width: widthOf(config.widths, c.field), minWidth: 60, flex: 0 },
                ])
              ),
            },
          },
        },
      },
    }),
    [config]
  );
  // The selection rides along with the grid's other props, so it survives a remount.
  const slots = useMemo<EntityCollectionProps<R, K>['slotProps']>(
    () => ({
      dataGrid: {
        ...gridSlots?.dataGrid,
        rowSelectionModel: selection,
        onRowSelectionModelChange: setSelection,
      },
    }),
    [gridSlots, selection]
  );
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
  const footInCard = Boolean(config.footnote) && onePage;

  return (
    <Stack sx={{ gap: '20px', flexGrow: 1, minHeight: 0 }}>
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }} role="search">
        <TextField
          variant="filled"
          size="small"
          label={config.searchLabel}
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            toFirstPage();
          }}
          // The sketch keeps the label small at the top, empty or not.
          slotProps={{ inputLabel: { shrink: true } }}
          // 8 + 12 = 20 px to the first chip, as the sketch (its 4 px 'Luft' and two gaps).
          sx={{ width: { xs: '100%', sm: 260 }, mr: 1.5 }}
        />
        {config.filters.map(f => (
          <FilterChip
            key={f.key}
            label={f.label}
            options={typeof f.options === 'function' ? f.options() : f.options}
            selected={filters[f.key] ?? []}
            onChange={next => {
              setFilters(prev => ({ ...prev, [f.key]: next }));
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
          maxWidth: tableWidth,
          '& [data-testid="collection-rows"]': { minHeight: rowsMinPx },
          '& .MuiDataGrid-root .MuiDataGrid-cell': { fontWeight: config.cellWeight },
          ...alignSx,
          ...(onePage && { [`& nav[aria-label="${labels.pagination}"]`]: { display: 'none' } }),
          // The card goes on below the grid: square bottom corners, no bottom border.
          ...(footInCard && {
            '& .MuiDataGrid-root': {
              borderBottom: 0,
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
            },
          }),
        }}
      >
        <Collection
          // A new column set remounts the grid: its widths come from `initialState`, read only
          // on mount. Sort and page are in `query`, so they stay.
          key={visible.join()}
          rows={shownRows}
          columns={columns}
          labels={labels}
          tools={false}
          rowTitle={config.rowTitle}
          slotProps={slots}
          query={query}
          onQueryChange={setQuery}
        />
        {config.footnote &&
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
              {config.footnote}
            </Typography>
          ) : (
            <Typography sx={{ ...FOOTNOTE_SX, mt: 1.5 }}>{config.footnote}</Typography>
          ))}
      </Box>
    </Stack>
  );
}
