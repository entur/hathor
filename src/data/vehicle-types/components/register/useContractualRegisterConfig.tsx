/**
 * The register's Kontraktskjøretøy view as a config for `RegisterTable` (sketch 17): columns,
 * widths, search and filters. A hook: labels follow the language, choices follow the rows.
 */
import { useMemo } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { createEntityCollection } from '../../../../components/collection/index.ts';
import { OpenRowButton } from '../../../../components/register/OpenRowButton.tsx';
import type { RegisterViewConfig } from '../../../../components/register/RegisterTable.tsx';
import { P } from '../../../../components/register/registerStyle.ts';
import { transportModeLabelKey } from '../../../netex/transportMode.ts';
import { formatDay } from '../../../vehicles/components/register/vehicleRegisterRow.ts';
import {
  contractualRegisterFields,
  type ContractualRegisterField,
  type ContractualRegisterRow,
} from './contractualRegisterRow.ts';
import { useRequirementText } from './useRequirementText.ts';

/** One collection for every render: the grid keeps its identity. */
const Collection = createEntityCollection(contractualRegisterFields);

const COLUMNS = ['name', 'transportMode', 'requirements', 'usedIn', 'changed'] as const;
/** The widths of the sketch's columns over the card, in column order. */
const WIDTHS = [250, 140, 400, 220, 190] as const;

/** A second, smaller line under a cell's text, as the sketch's "CVT:VehicleType:1". */
const SUB_SX = { fontSize: 12, lineHeight: '16px', color: P.textSubdued } as const;

/**
 * The Kontraktskjøretøy view's config.
 *
 * @param {readonly ContractualRegisterRow[]} rows the rows, for the filter choices
 * @returns {RegisterViewConfig<ContractualRegisterRow, ContractualRegisterField>} the config
 */
export function useContractualRegisterConfig(
  rows: readonly ContractualRegisterRow[]
): RegisterViewConfig<ContractualRegisterRow, ContractualRegisterField> {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const requirementText = useRequirementText();

  return useMemo(() => {
    const modeText = (r: ContractualRegisterRow) =>
      r.transportMode ? t(transportModeLabelKey(r.transportMode)) : '';
    const requirementsText = (r: ContractualRegisterRow) =>
      r.requirements.length
        ? r.requirements.map(requirementText).join(' · ')
        : t('register.contractual.noRequirements');
    const usedText = (r: ContractualRegisterRow) =>
      r.usedInCount
        ? t('register.contractual.usedIn', { count: r.usedInCount })
        : t('register.contractual.unused');
    const modes = [...new Set(rows.flatMap(r => (r.transportMode ? [r.transportMode] : [])))];
    const contracts = [...new Set(rows.flatMap(r => r.contractNumbers))].sort((a, b) =>
      a.localeCompare(b, language)
    );
    return {
      Collection,
      columns: [
        {
          field: 'name',
          label: t('register.contractual.col.name'),
          // Opens the details panel; the id under it.
          render: r => (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
              }}
            >
              <Box sx={{ fontWeight: 500 }}>
                <OpenRowButton id={r.id} text={r.name} />
              </Box>
              <Box sx={SUB_SX}>{r.id}</Box>
            </Box>
          ),
        },
        {
          field: 'transportMode',
          label: t('register.contractual.col.transportMode'),
          render: modeText,
          text: modeText,
        },
        {
          field: 'requirements',
          label: t('register.contractual.col.requirements'),
          render: requirementsText,
          text: requirementsText,
        },
        {
          field: 'usedIn',
          label: t('register.contractual.col.usedIn'),
          render: r => (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box>{usedText(r)}</Box>
              {r.contractNumbers.length > 0 && (
                <Box sx={SUB_SX}>{r.contractNumbers.join(', ')}</Box>
              )}
            </Box>
          ),
          text: r => [usedText(r), ...r.contractNumbers].join(' '),
        },
        {
          field: 'changed',
          label: t('register.contractual.col.changed'),
          render: r => (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box>{formatDay(r.changed, language)}</Box>
              {r.changedBy && (
                <Box sx={SUB_SX}>{t('register.contractual.changedBy', { name: r.changedBy })}</Box>
              )}
            </Box>
          ),
          text: r => formatDay(r.changed, language),
        },
      ],
      fixed: 1,
      groups: [{ label: t('register.contractual.group'), columns: COLUMNS.slice(1) }],
      widths: Object.fromEntries(COLUMNS.map((k, i) => [k, WIDTHS[i]])),
      wrapCells: true,
      multiline: true,
      minWidths: { name: 200, transportMode: 120, requirements: 220, usedIn: 160, changed: 140 },
      selectable: false,
      rowHeight: 56,
      cellWeight: 400,
      alignLeft: ['requirements', 'usedIn'],
      searchLabel: t('register.contractual.searchLabel'),
      searchHint: t('register.contractual.searchHint'),
      noun: t('register.contractual.noun'),
      searchText: r => [r.name, r.id, r.description, ...r.contractNumbers, requirementsText(r)],
      filters: [
        {
          key: 'transportMode',
          label: t('register.contractual.col.transportMode'),
          // The mode itself is what the address keeps; only its name follows the language.
          options: () => modes.map(m => ({ value: m, label: t(transportModeLabelKey(m)) })),
          values: r => (r.transportMode ? [r.transportMode] : []),
        },
        {
          key: 'contract',
          label: t('register.contractual.filter.contract'),
          options: contracts,
          values: r => r.contractNumbers,
        },
      ],
      rowTitle: r => r.name,
      // With the panel open the requirements step aside (the panel shows them in full).
      panel: {
        hides: ['requirements'],
        grows: 'usedIn',
        widths: { name: 240, transportMode: 130, usedIn: 120, changed: 150 },
      },
      footnote: t('register.contractual.footnote'),
    };
  }, [t, language, rows, requirementText]);
}
