/**
 * The register's Kjøretøy view as a config for `RegisterTable`: columns, column panel, widths,
 * search and filters. A hook, not a constant: the labels follow the language and the filter
 * choices follow the rows. Memoised on those, so the table does not rebuild on every render.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createEntityCollection,
  type FieldEntry,
} from '../../../../components/collection/index.ts';
import { OpenRowButton } from '../../../../components/register/OpenRowButton.tsx';
import type { RegisterViewConfig } from '../../../../components/register/RegisterTable.tsx';
import { transportModeLabelKey } from '../../../netex/transportMode.ts';
import { VehicleFleetChips } from './VehicleFleetChips.tsx';
import {
  formatDay,
  vehicleRegisterFields,
  type VehicleRegisterField,
  type VehicleRegisterRow,
} from './vehicleRegisterRow.ts';

type Entry = FieldEntry<VehicleRegisterField, VehicleRegisterRow>;

/** One collection for every render: the grid keeps its identity. */
const Collection = createEntityCollection(vehicleRegisterFields);

/** The address's value for "no fleet", whatever language its label is in. */
const NO_FLEET = 'none';

const uniqueSorted = (values: readonly string[], language: string) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, language));

/**
 * The Kjøretøy view's config.
 *
 * @param {readonly VehicleRegisterRow[]} rows the rows, for the filter choices
 * @returns {RegisterViewConfig<VehicleRegisterRow, VehicleRegisterField>} the config
 */
export function useVehicleRegisterConfig(
  rows: readonly VehicleRegisterRow[]
): RegisterViewConfig<VehicleRegisterRow, VehicleRegisterField> {
  const { t, i18n } = useTranslation();
  const language = i18n.language;

  const options = useMemo(
    () => ({
      fleet: uniqueSorted(
        rows.flatMap(r => r.fleetList),
        language
      ),
      model: uniqueSorted(
        rows.map(r => r.modelName),
        language
      ),
      owner: uniqueSorted(
        rows.map(r => r.owner),
        language
      ),
    }),
    [rows, language]
  );

  return useMemo(() => {
    const col = (field: VehicleRegisterField): Entry => ({
      field,
      label: t(`register.vehicles.col.${field}`),
    });
    const day = (field: 'changed' | 'buildDate' | 'registrationDate'): Entry => ({
      ...col(field),
      render: r => formatDay(r[field], language),
      text: r => formatDay(r[field], language),
    });
    const modeText = (r: VehicleRegisterRow) => t(transportModeLabelKey(r.transportMode));
    const noFleet = t('register.vehicles.noFleet');

    return {
      Collection,
      // Reg.nr. first: the number people know a vehicle by. The NMR-ID and the model id are
      // codes, in "Velg kolonner" and the details panel, not shown by default.
      columns: [
        {
          ...col('registrationNumber'),
          render: r => <OpenRowButton id={r.id} text={r.registrationNumber || r.id} />,
        },
        col('id'),
        col('operationalNumber'),
        col('model'),
        col('modelId'),
        { ...col('transportMode'), render: modeText, text: modeText },
        col('owner'),
        {
          ...col('fleetList'),
          render: r => (
            <VehicleFleetChips registrationNumber={r.registrationNumber} fleets={r.fleets} />
          ),
        },
        day('changed'),
        col('chassisNumber'),
        day('buildDate'),
        day('registrationDate'),
      ],
      fixed: 1,
      groups: [
        {
          label: t('register.vehicles.group.vehicle'),
          columns: [
            'id',
            'operationalNumber',
            'owner',
            'fleetList',
            'changed',
            'chassisNumber',
            'buildDate',
            'registrationDate',
          ],
        },
        {
          label: t('register.vehicles.group.model'),
          columns: ['model', 'modelId', 'transportMode'],
        },
      ],
      defaults: ['operationalNumber', 'model', 'transportMode', 'owner', 'fleetList', 'changed'],
      widths: {
        id: 150,
        registrationNumber: 100,
        operationalNumber: 80,
        model: 200,
        modelId: 170,
        transportMode: 140,
        owner: 130,
        fleetList: 256,
        changed: 108,
      },
      // Beside the side navigation the card has about 1006 px: the columns share it, each down
      // to what holds its header and its longest value.
      minWidths: {
        registrationNumber: 100,
        id: 150,
        operationalNumber: 80,
        model: 180,
        modelId: 150,
        transportMode: 140,
        owner: 130,
        fleetList: 220,
        changed: 100,
      },
      selectable: true,
      rowHeight: 44,
      cellWeight: 400,
      initialSort: { field: 'registrationNumber', dir: 'asc' },
      searchLabel: t('register.vehicles.searchLabel'),
      searchHint: t('register.vehicles.searchHint'),
      noun: t('register.vehicles.noun'),
      // Fleet names too: users search for what they see in the table.
      searchText: r => [
        r.id,
        r.registrationNumber,
        r.operationalNumber,
        r.modelName,
        r.modelId,
        ...r.fleetList,
      ],
      filters: [
        {
          key: 'fleet',
          label: t('register.vehicles.filter.fleet'),
          options: options.fleet,
          values: r => r.fleetList,
        },
        {
          key: 'model',
          label: t('register.vehicles.filter.model'),
          options: options.model,
          values: r => [r.modelName],
        },
        {
          key: 'transportMode',
          label: t('register.vehicles.col.transportMode'),
          // The mode itself is what the address keeps; only its name follows the language.
          options: () =>
            [...new Set(rows.map(r => r.transportMode))]
              .map(mode => ({ value: mode, label: t(transportModeLabelKey(mode)) }))
              .sort((a, b) => a.label.localeCompare(b.label, language)),
          values: r => [r.transportMode],
        },
        {
          key: 'owner',
          label: t('register.vehicles.filter.owner'),
          options: options.owner,
          values: r => [r.owner],
        },
        // The filters the sketch keeps folded.
        {
          key: 'more',
          label: t('register.vehicles.filter.more'),
          options: [{ value: NO_FLEET, label: noFleet }],
          values: r => (r.fleets.length === 0 ? [NO_FLEET] : []),
        },
      ],
      rowTitle: r => r.registrationNumber || r.id,
      // With the details panel open, the columns step aside that do not fit, those the panel
      // shows itself first. A filter in use stays.
      panel: {
        hides: ['modelId', 'transportMode', 'owner', 'changed'],
        grows: 'fleetList',
        widths: { model: 260 },
      },
    };
  }, [t, language, options, rows]);
}
