/**
 * The three views of the register, as configs for {@link RegisterTable}: Kjøretøy (sketch 01,
 * 01c), Flåter (sketch 02) and Kontraktskjøretøy (sketch 17). Module level, so each config —
 * columns, filters, widths — is built once and stays stable.
 */
import {
  CentredText,
  KindBadge,
  LinkCell,
  RequirementsCell,
  TwoLines,
  UsedInCell,
} from './cells.tsx';
import { OpenRowButton } from '../../../components/register/OpenRowButton.tsx';
import { createEntityCollection, type FieldEntry } from '../../../components/collection/index.ts';
import type { TransportMode } from '../../../data/netex/transportMode.ts';
import { FleetChips } from './FleetChips.tsx';
import type { RegisterViewConfig } from '../../../components/register/RegisterTable.tsx';
import {
  CONTRACT_ROWS,
  contractFields,
  FLEET_KINDS,
  FLEET_ROWS,
  fleetFields,
  modeText,
  registerFields,
  VEHICLE_FILTER_OPTIONS,
  contentText,
  type ContractField,
  type ContractRow,
  type FleetField,
  type FleetRow,
  norwegianDate,
  type RegisterField,
  type RegisterRow,
} from '../registerData.ts';

const uniq = (values: readonly string[]) => [...new Set(values)];
/** A contractual vehicle's agreement numbers, or "Ikke i bruk". */
const usedInAgreements = (r: ContractRow) =>
  r.usedIn ? [...r.usedIn.agreements] : ['Ikke i bruk'];

/** The transport mode as text only, as the sketches (the product draws an icon beside it). */
const modeEntry = <K extends string, R extends { transportMode: TransportMode }>(
  field: K
): FieldEntry<K, R> => ({
  field,
  label: 'Transportmodus',
  render: r => modeText(r.transportMode),
  text: r => modeText(r.transportMode),
});

/** The widths of sketches 02 and 17: six columns over the 1344 px card, in column order. */
const SIX_COLUMNS = [250, 140, 330, 170, 170, 282] as const;
const sixWide = <K extends string>(keys: readonly K[]) =>
  Object.fromEntries(keys.map((k, i) => [k, SIX_COLUMNS[i]])) as Partial<Record<K, number>>;

// ─── Kjøretøy (sketch 01, 01c) ────────────────────────────────────────────────────────────

type VEntry = FieldEntry<RegisterField, RegisterRow>;
const vDate = (field: 'changed' | 'buildDate' | 'registrationDate', label: string): VEntry => ({
  field,
  label,
  render: r => norwegianDate(r[field]),
  text: r => norwegianDate(r[field]),
});
const NO_FLEET = 'Uten flåte';

export const VEHICLES: RegisterViewConfig<RegisterRow, RegisterField> = {
  Collection: createEntityCollection(registerFields),
  // Reg.nr. first: the number people know a vehicle by. The NMR-ID and the Modell-ID are codes,
  // in "Velg kolonner" and the details panel, not shown by default.
  columns: [
    {
      field: 'registrationNumber',
      label: 'Reg.nr.',
      // Opens the details panel (sketch 10).
      render: r => <OpenRowButton id={r.id} text={r.registrationNumber} />,
    },
    { field: 'nmrId', label: 'NMR-ID' },
    { field: 'operationalNumber', label: 'Driftsnr.' },
    { field: 'model', label: 'Modell' },
    { field: 'modelId', label: 'Modell-ID' },
    modeEntry('transportMode'),
    { field: 'owner', label: 'Eier' },
    {
      field: 'fleetList',
      label: 'Flåter',
      render: r => <FleetChips registrationNumber={r.registrationNumber} fleets={r.fleets} />,
    },
    vDate('changed', 'Sist endret'),
    { field: 'chassisNumber', label: 'Understellsnr.' },
    vDate('buildDate', 'Byggedato'),
    vDate('registrationDate', 'Registreringsdato'),
  ],
  fixed: 1,
  groups: [
    {
      label: 'Kjøretøy',
      columns: [
        'nmrId',
        'operationalNumber',
        'owner',
        'fleetList',
        'changed',
        'chassisNumber',
        'buildDate',
        'registrationDate',
      ],
    },
    { label: 'Modell', columns: ['model', 'modelId', 'transportMode'] },
  ],
  defaults: ['operationalNumber', 'model', 'transportMode', 'owner', 'fleetList', 'changed'],
  widths: {
    nmrId: 150,
    registrationNumber: 100,
    operationalNumber: 80,
    model: 200,
    modelId: 170,
    // The sketch's 100 cut the header to "Transport…".
    transportMode: 140,
    owner: 130,
    fleetList: 256,
    // The sketch has 110; 2 px less so the card's own border fits the 1344 px it has at 1440.
    changed: 108,
  },
  // Beside the side navigation at 1440 the card has about 1006 px, not the sketch's 1344: the
  // columns share it, each down to what holds its header and its longest value.
  minWidths: {
    registrationNumber: 100,
    nmrId: 150,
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
  searchLabel: 'Søk i kjøretøy',
  searchHint: 'Reg.nr., modell eller NMR-ID',
  noun: 'kjøretøy',
  // Fleet names too: users search for what they see in the table.
  searchText: r => [
    r.id,
    r.registrationNumber,
    r.operationalNumber,
    r.model.name,
    r.model.id,
    ...r.fleetList,
  ],
  filters: [
    {
      key: 'fleet',
      label: 'Flåte',
      options: VEHICLE_FILTER_OPTIONS.fleet,
      values: r => r.fleetList,
    },
    {
      key: 'model',
      label: 'Modell',
      options: VEHICLE_FILTER_OPTIONS.model,
      values: r => [r.model.name],
    },
    {
      key: 'transportMode',
      label: 'Transportmodus',
      // Translated when shown, as the rows' values are: the story switches language after import.
      options: () => [modeText('BUS')],
      values: r => [modeText(r.transportMode)],
    },
    { key: 'owner', label: 'Eier', options: VEHICLE_FILTER_OPTIONS.owner, values: r => [r.owner] },
    // "Flere filtre": the filters the sketch keeps folded.
    {
      key: 'more',
      label: 'Flere filtre',
      options: [NO_FLEET],
      values: r => (r.fleets.length === 0 ? [NO_FLEET] : []),
    },
  ],
  rowTitle: r => r.registrationNumber,
  // Sketch 10: with the panel open, the columns step aside that do not fit, those the panel
  // shows itself first (Modell-ID, transport mode, owner). At 1440 px all four go, as the
  // sketch; Modell widens and Flåter fills what is left. A filter in use stays.
  panel: {
    hides: ['modelId', 'transportMode', 'owner', 'changed'],
    grows: 'fleetList',
    widths: { model: 260 },
  },
};

// ─── Flåter (sketch 02) ───────────────────────────────────────────────────────────────────

const FLEET_COLUMNS = [
  'name',
  'kind',
  'agreementText',
  'counterpartyText',
  'content',
  'link',
] as const;

export const FLEETS: RegisterViewConfig<FleetRow, FleetField> = {
  Collection: createEntityCollection(fleetFields),
  columns: [
    {
      field: 'name',
      label: 'Navn',
      // Opens the details panel (sketch 02b).
      render: r => <CentredText text={<OpenRowButton id={r.id} text={r.name} />} strong />,
    },
    { field: 'kind', label: 'Type', render: r => <KindBadge kind={r.kind} /> },
    {
      field: 'agreementText',
      label: 'Avtale',
      render: r =>
        r.agreement ? (
          <TwoLines main={r.agreement.name} sub={r.agreement.number} />
        ) : (
          <CentredText text="Ingen avtale" subdued />
        ),
    },
    {
      field: 'counterpartyText',
      label: 'Motpart',
      // Said in words, as Ingen avtale beside it, not a dash.
      render: r => r.counterparty ?? <CentredText text="Ingen motpart" subdued />,
    },
    {
      field: 'content',
      label: 'Innhold',
      // A no-break space: the number stays with its unit when the column wraps.
      render: r => contentText(r.content),
      text: r => contentText(r.content),
    },
    { field: 'link', label: 'Koblet til', render: r => <LinkCell link={r.link} /> },
  ],
  fixed: 1,
  groups: [{ label: 'Flåte', columns: FLEET_COLUMNS.slice(1) }],
  widths: sixWide(FLEET_COLUMNS),
  // Room for the longest word in each (Kontraktsflåte, fylkeskommune), "30 kontraktskjøretøy"
  // and "Opprett flåte for avtalen" on one line; together under the 1006 px at 1440 with the
  // side navigation.
  wrapCells: true,
  minWidths: {
    name: 180,
    kind: 130,
    agreementText: 190,
    counterpartyText: 130,
    content: 165,
    link: 200,
  },
  selectable: false,
  rowHeight: 56,
  cellWeight: 400,
  alignLeft: ['content'],
  searchLabel: 'Søk i flåter',
  searchHint: 'Flåte, avtale eller ID',
  noun: 'flåter',
  searchText: r => [r.name, r.id, r.agreementText],
  filters: [
    { key: 'kind', label: 'Type', options: FLEET_KINDS, values: r => [r.kind] },
    {
      key: 'counterparty',
      label: 'Motpart',
      options: uniq(FLEET_ROWS.flatMap(r => (r.counterparty ? [r.counterparty] : []))),
      values: r => (r.counterparty ? [r.counterparty] : []),
    },
    {
      key: 'agreement',
      label: 'Avtale',
      options: uniq(FLEET_ROWS.flatMap(r => (r.agreement ? [r.agreement.number] : []))),
      values: r => (r.agreement ? [r.agreement.number] : []),
    },
  ],
  rowTitle: r => r.name,
  // Sketch 02b: with the panel open, Motpart and Koblet til step aside (the panel shows both);
  // Avtale fills what is left.
  panel: {
    hides: ['link', 'counterpartyText'],
    grows: 'agreementText',
    widths: { name: 300, kind: 140, agreementText: 280, content: 170 },
  },
  footnote:
    '«Koblet til» viser flåten på den andre siden av samme avtale. Hvor godt kravene er oppfylt, ser du når du åpner avtalen.',
};

// ─── Kontraktskjøretøy (sketch 17) ────────────────────────────────────────────────────────

const CONTRACT_COLUMNS = [
  'name',
  'transportMode',
  'requirements',
  'usedInText',
  'owner',
  'changed',
] as const;

export const CONTRACTS: RegisterViewConfig<ContractRow, ContractField> = {
  Collection: createEntityCollection(contractFields),
  columns: [
    // The name alone: the id is a code (search still finds it). Opens the panel (sketch 17b).
    {
      field: 'name',
      label: 'Navn',
      render: r => <CentredText text={<OpenRowButton id={r.id} text={r.name} />} strong />,
    },
    modeEntry('transportMode'),
    {
      field: 'requirements',
      label: 'Hovedkrav',
      render: r => <RequirementsCell requirements={r.requirements} />,
    },
    { field: 'usedInText', label: 'Brukes i', render: r => <UsedInCell usedIn={r.usedIn} /> },
    { field: 'owner', label: 'Eier' },
    {
      field: 'changed',
      label: 'Sist endret',
      render: r => <TwoLines main={norwegianDate(r.changed)} sub={`av ${r.changedBy}`} />,
      text: r => norwegianDate(r.changed),
    },
  ],
  fixed: 1,
  groups: [{ label: 'Kontraktskjøretøy', columns: CONTRACT_COLUMNS.slice(1) }],
  widths: sixWide(CONTRACT_COLUMNS),
  wrapCells: true,
  minWidths: {
    name: 180,
    transportMode: 140,
    requirements: 220,
    usedInText: 170,
    owner: 110,
    changed: 110,
  },
  selectable: false,
  rowHeight: 56,
  cellWeight: 400,
  searchLabel: 'Søk i kontraktskjøretøy',
  searchHint: 'Navn, krav eller ID',
  noun: 'kontraktskjøretøy',
  searchText: r => [r.name, r.id, r.requirements],
  filters: [
    {
      key: 'transportMode',
      label: 'Transportmodus',
      options: () => uniq(CONTRACT_ROWS.map(r => modeText(r.transportMode))),
      values: r => [modeText(r.transportMode)],
    },
    {
      key: 'owner',
      label: 'Eier',
      options: uniq(CONTRACT_ROWS.map(r => r.owner)),
      values: r => [r.owner],
    },
    {
      key: 'usedIn',
      label: 'Brukes i avtale',
      // One choice per agreement: a contractual vehicle in two agreements is found under each.
      options: uniq(CONTRACT_ROWS.flatMap(usedInAgreements)),
      values: usedInAgreements,
    },
  ],
  rowTitle: r => r.name,
  // Sketch 17b: with the panel open, Hovedkrav and Eier step aside (the panel shows
  // both); Sist endret fills what is left.
  panel: {
    hides: ['requirements', 'owner'],
    grows: 'changed',
    widths: { name: 300, transportMode: 140, usedInText: 220, changed: 234 },
  },
  footnote:
    'Kontraktskjøretøy er kravsett som gjenbrukes på tvers av avtaler. Antall settes i hver kontraktsflåte.',
};
