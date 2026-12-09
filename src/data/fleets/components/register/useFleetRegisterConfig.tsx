/**
 * The register's Flåter view as a config for `RegisterTable`: columns, widths, search and
 * filters. A hook, like the Kjøretøy one: labels follow the language, choices follow the rows.
 */
import { useMemo } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { createEntityCollection } from '../../../../components/collection/index.ts';
import { OpenRowButton } from '../../../../components/register/OpenRowButton.tsx';
import type { RegisterViewConfig } from '../../../../components/register/RegisterTable.tsx';
import { KindBadge, LinkCell } from './FleetCells.tsx';
import {
  fleetRegisterFields,
  type FleetRegisterField,
  type FleetRegisterRow,
} from './fleetRegisterRow.ts';

/** One collection for every render: the grid keeps its identity. */
const Collection = createEntityCollection(fleetRegisterFields);

const uniqueSorted = (values: readonly string[], language: string) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, language));

const COLUMNS = ['name', 'kind', 'contractNumber', 'organisation', 'count', 'link'] as const;
/** The widths of the sketch's six columns over the 1344 px card, in column order. */
const SIX_COLUMNS = [250, 140, 330, 170, 170, 282] as const;

/**
 * The Flåter view's config.
 *
 * @param {readonly FleetRegisterRow[]} rows the rows, for the filter choices
 * @returns {RegisterViewConfig<FleetRegisterRow, FleetRegisterField>} the config
 */
export function useFleetRegisterConfig(
  rows: readonly FleetRegisterRow[]
): RegisterViewConfig<FleetRegisterRow, FleetRegisterField> {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  return useMemo(() => {
    const kindText = (r: FleetRegisterRow) => t(`register.fleets.kind.${r.kind}`);
    const contentText = (r: FleetRegisterRow) =>
      // A no-break space: the number stays with its unit when the column wraps.
      t(r.kind === 'PHYSICAL' ? 'register.fleets.vehicles' : 'register.fleets.types', {
        count: r.count,
      }).replace(' ', ' ');
    return {
      Collection,
      columns: [
        {
          field: 'name',
          label: t('register.fleets.col.name'),
          // Opens the details panel.
          render: r => (
            <Box sx={{ display: 'flex', alignItems: 'center', height: '100%', fontWeight: 500 }}>
              <OpenRowButton id={r.id} text={r.name} />
            </Box>
          ),
        },
        {
          field: 'kind',
          label: t('register.fleets.col.kind'),
          render: r => <KindBadge kind={r.kind} />,
          text: kindText,
        },
        { field: 'contractNumber', label: t('register.fleets.col.contractNumber') },
        {
          field: 'organisation',
          label: t('register.fleets.col.organisation'),
          // Said in words, as the no-link text beside it, not a dash.
          render: r => r.organisation || t('register.fleets.noOrganisation'),
        },
        {
          field: 'count',
          label: t('register.fleets.col.count'),
          render: contentText,
          text: contentText,
        },
        {
          field: 'link',
          label: t('register.fleets.col.link'),
          render: r => <LinkCell link={r.link} />,
        },
      ],
      fixed: 1,
      groups: [{ label: t('register.fleets.group'), columns: COLUMNS.slice(1) }],
      widths: Object.fromEntries(COLUMNS.map((k, i) => [k, SIX_COLUMNS[i]])),
      // Room for the longest word in each and "30 kontraktskjøretøy" on one line; together under
      // the 1006 px beside the side navigation at 1440.
      wrapCells: true,
      minWidths: {
        name: 180,
        kind: 130,
        contractNumber: 190,
        organisation: 130,
        count: 165,
        link: 200,
      },
      selectable: false,
      rowHeight: 56,
      cellWeight: 400,
      alignLeft: ['count'],
      searchLabel: t('register.fleets.searchLabel'),
      searchHint: t('register.fleets.searchHint'),
      noun: t('register.fleets.noun'),
      searchText: r => [r.name, r.id, r.contractNumber],
      filters: [
        {
          key: 'kind',
          label: t('register.fleets.col.kind'),
          // The kind itself is what the address keeps; only its name follows the language.
          options: () => [
            { value: 'CONTRACTUAL', label: t('register.fleets.kind.CONTRACTUAL') },
            { value: 'PHYSICAL', label: t('register.fleets.kind.PHYSICAL') },
          ],
          values: r => [r.kind],
        },
        {
          key: 'organisation',
          label: t('register.fleets.col.organisation'),
          options: uniqueSorted(
            rows.map(r => r.organisation),
            language
          ),
          values: r => (r.organisation ? [r.organisation] : []),
        },
        {
          key: 'contract',
          label: t('register.fleets.col.contractNumber'),
          options: uniqueSorted(
            rows.map(r => r.contractNumber),
            language
          ),
          values: r => (r.contractNumber ? [r.contractNumber] : []),
        },
      ],
      rowTitle: r => r.name,
      // With the panel open the organisation and the link step aside (the panel shows both);
      // the contract number fills what is left.
      panel: {
        hides: ['link', 'organisation'],
        grows: 'contractNumber',
        widths: { name: 300, kind: 140, contractNumber: 280, count: 170 },
      },
      footnote: t('register.fleets.footnote'),
    };
  }, [t, language, rows]);
}
