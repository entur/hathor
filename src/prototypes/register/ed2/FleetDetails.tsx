/**
 * A fleet in the details panel (sketches 02b–02e): its agreement, the fleet on the other side
 * of it, how well the requirements are met, and its vehicles or contractual vehicles. The
 * links between records are real (another fleet's panel, a contractual vehicle's, the
 * vehicles filtered on this fleet); the buttons that edit or open a full view do nothing yet.
 */
import EditIcon from '@mui/icons-material/Edit';
import { Button, Typography } from '@mui/material';
import { FLEET_DETAILS, OTHER_CONTRACT_NAMES, type FleetDetail } from '../panelData.ts';
import {
  norwegianDate,
  type ContractRow,
  type FleetRow,
  type RegisterRow,
} from '../registerData.ts';
import { BODY, BOX_TITLE, DASH, SMALL, SMALL_BUTTON_SX } from './panelStyle.ts';
import { registerHref } from './registerHref.ts';
import {
  FieldList,
  PanelBox,
  PanelLines,
  PanelLink,
  PanelSection,
  SidePanel,
} from './SidePanel.tsx';

const NO_DETAIL: FleetDetail = { createdBy: DASH, responsible: DASH, description: DASH };

/** "22 av 30 kjøretøy levert · 19 oppfyller alle kravene · 3 har avvik". */
const coverage = (delivered: number, required: number, deviations = 0) => {
  const off = Math.min(deviations, delivered);
  return `${delivered} av ${required} kjøretøy levert · ${delivered - off} oppfyller alle kravene · ${off} har avvik`;
};

/** "Volvo 8900 LE (14) · Solaris Urbino 12 electric (6)": the most first. */
const byModel = (vehicles: readonly RegisterRow[]) => {
  const counts = new Map<string, number>();
  for (const v of vehicles) counts.set(v.model.name, (counts.get(v.model.name) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `${name} (${n})`)
    .join(' · ');
};

/** The contractual vehicles a contract fleet asks for: how many, and the row if the user's
 *  list has it (a vehicle in an agreement the user is not part of has only a name). */
const askedOf = (d: FleetDetail | undefined, contracts: readonly ContractRow[]) =>
  (d?.contractVehicles ?? []).map(cv => {
    const row = contracts.find(c => c.id === cv.id);
    return { ...cv, row, name: row?.name ?? OTHER_CONTRACT_NAMES[cv.id] ?? cv.id };
  });
type Asked = ReturnType<typeof askedOf>[number];

/** The one changed last, so "Sist endret" is true of the whole list. */
const latestOf = (asked: readonly Asked[]) =>
  asked.reduce<ContractRow | undefined>(
    (last, a) => (a.row && (!last || a.row.changed > last.changed) ? a.row : last),
    undefined
  );

export interface FleetDetailsProps {
  id: string;
  fleet: FleetRow;
  /** Every fleet, with today's vehicle counts: the linked one is found among them. */
  fleets: readonly FleetRow[];
  contracts: readonly ContractRow[];
  vehicles: readonly RegisterRow[];
  onClose: () => void;
  fullWidth: boolean;
}

/**
 * The fleet's panel.
 *
 * @param {FleetDetailsProps} props the fleet, the rows it links to, and the panel's state
 * @returns {JSX.Element} the panel
 */
export function FleetDetails({
  id,
  fleet,
  fleets,
  contracts,
  vehicles,
  onClose,
  fullWidth,
}: FleetDetailsProps) {
  const d = FLEET_DETAILS[fleet.id] ?? NO_DETAIL;
  const isContract = fleet.kind === 'Kontraktsflåte';
  // By id: an operator often gives its fleet the contract fleet's name.
  const linkId = 'id' in fleet.link ? fleet.link.id : undefined;
  const linked = linkId ? fleets.find(f => f.id === linkId) : undefined;
  const fields = [
    ['Avtale', fleet.agreement?.name ?? `Ingen ${DASH} lokal flåte`],
    ['Avtale-ID', fleet.agreement?.number ?? DASH],
    ['Oppdragsgiver', d.client ?? DASH],
    ['Leverandør', d.supplier ?? DASH],
    ['Ansvarlig', d.responsible],
    ['Beskrivelse', d.description],
  ] as const;

  return (
    <SidePanel
      id={id}
      title={fleet.name}
      subtitle={`${fleet.kind}  ·  opprettet av ${d.createdBy}`}
      meta={fleet.id}
      onClose={onClose}
      fullWidth={fullWidth}
      actions={
        <>
          {!isContract && (
            <Button variant="outlined" size="small" sx={SMALL_BUTTON_SX}>
              Legg til kjøretøy
            </Button>
          )}
          <Button
            variant="outlined"
            size="small"
            startIcon={<EditIcon aria-hidden />}
            sx={SMALL_BUTTON_SX}
          >
            Rediger {isContract ? 'kontraktsflåte' : 'flåte'}
          </Button>
          <PanelLink strong>Åpne i full visning</PanelLink>
        </>
      }
    >
      <PanelSection title={isContract ? 'Om kontraktsflåten' : 'Om flåten'}>
        <FieldList fields={fields} />
      </PanelSection>
      {isContract ? (
        <ContractFleetSections fleet={fleet} d={d} linked={linked} contracts={contracts} />
      ) : (
        <OwnFleetSections
          fleet={fleet}
          d={d}
          linked={linked}
          contracts={contracts}
          vehicles={vehicles}
        />
      )}
      {d.history && (
        <PanelSection title="Historikk">
          <PanelLines lines={d.history} />
        </PanelSection>
      )}
    </SidePanel>
  );
}

interface SectionsProps {
  fleet: FleetRow;
  d: FleetDetail;
  /** The fleet on the other side of the agreement, if there is one yet. */
  linked: FleetRow | undefined;
  contracts: readonly ContractRow[];
}

/** An operator's fleet (02b, 02d): its contract fleet, the requirements met, its vehicles. */
function OwnFleetSections({
  fleet,
  d,
  linked,
  contracts,
  vehicles,
}: SectionsProps & { vehicles: readonly RegisterRow[] }) {
  const inFleet = vehicles.filter(v => v.fleetList.includes(fleet.name));
  const linkedDetail = linked && FLEET_DETAILS[linked.id];
  const asked = askedOf(linkedDetail, contracts);
  const latest = latestOf(asked);
  return (
    <>
      {fleet.agreement ? (
        <PanelSection title="Koblet til kontraktsflåte">
          {linked ? (
            <PanelBox>
              <Typography sx={BOX_TITLE}>{linked.name}</Typography>
              <Typography sx={{ ...SMALL, fontWeight: 500 }}>
                {linked.id} · opprettet av {linkedDetail?.createdBy ?? DASH}
              </Typography>
              {/* Every one it asks for, not just the first (CVT:Fleet:2 asks for two). */}
              {asked.map(a => (
                <Typography key={a.id} sx={BODY}>
                  {a.count} × {a.name}
                  {a.row && `: ${a.row.requirements}`}
                </Typography>
              ))}
              {latest && (
                <Typography sx={SMALL}>
                  {asked.length > 1 ? 'Kontraktskjøretøyene' : 'Kontraktskjøretøyet'} ble sist
                  endret {norwegianDate(latest.changed)}
                </Typography>
              )}
              <PanelLink to={registerHref('fleets', { id: linked.id })}>
                Se kontraktsflåten
              </PanelLink>
            </PanelBox>
          ) : (
            <Typography sx={BODY}>
              Ingen kontraktsflåte ennå {DASH} {d.client ?? 'oppdragsgiveren'} har ikke opprettet en
              kontraktsflåte for avtalen.
            </Typography>
          )}
        </PanelSection>
      ) : (
        <PanelSection title="Avtale">
          <PanelBox>
            <Typography sx={BOX_TITLE}>Ikke knyttet til en avtale</Typography>
            <Typography sx={SMALL}>Lokale flåter kobles ikke til en kontraktsflåte.</Typography>
            <Typography sx={BODY}>
              Knytter du flåten til en avtale, kobles den automatisk til kontraktsflåten fra
              oppdragsgiveren hvis den finnes.
            </Typography>
            <PanelLink>Knytt til avtale</PanelLink>
          </PanelBox>
        </PanelSection>
      )}
      {linked && (
        <PanelSection title="Kravdekning">
          <Typography sx={BODY}>
            {coverage(inFleet.length, linked.content.count, d.deviations)}
          </Typography>
          <PanelLink>Se hvilke kjøretøy som avviker i full visning</PanelLink>
        </PanelSection>
      )}
      <PanelSection title={`Kjøretøy (${inFleet.length})`}>
        <Typography sx={BODY}>
          {inFleet.length ? byModel(inFleet) : 'Ingen kjøretøy i flåten ennå.'}
        </Typography>
        {inFleet.length > 0 && (
          // The same list in the table, filtered on this fleet (sketch 15): sort, tick, act.
          <PanelLink to={registerHref('vehicles', { filters: { fleet: fleet.name } })}>
            Se kjøretøyene i registertabellen
          </PanelLink>
        )}
      </PanelSection>
    </>
  );
}

/** A contract fleet (02c, 02e): the contractual vehicles it asks for, the operator's fleet
 *  that delivers them, and how well they meet the requirements. */
function ContractFleetSections({ fleet, d, linked, contracts }: SectionsProps) {
  const asked = askedOf(d, contracts);
  const total = asked.reduce((n, a) => n + a.count, 0);
  const one = asked.length === 1 ? asked[0] : undefined;
  const changed = latestOf(asked);
  return (
    <>
      <PanelSection title="Kontraktskjøretøy">
        <PanelBox>
          {one ? (
            <>
              <Typography sx={BOX_TITLE}>
                {one.count} × {one.name}
              </Typography>
              <Typography sx={{ ...SMALL, fontWeight: 500 }}>{one.id}</Typography>
              {one.row && <Typography sx={BODY}>{one.row.requirements}</Typography>}
            </>
          ) : (
            <>
              <Typography sx={BOX_TITLE}>{total} kontraktskjøretøy</Typography>
              <PanelLines lines={asked.map(a => `${a.count} × ${a.name} · ${a.id}`)} />
            </>
          )}
          {changed && (
            <Typography sx={SMALL}>
              Sist endret {norwegianDate(changed.changed)} av {changed.changedBy}
              {/* With several, which one: the date is that one's, not all of them. */}
              {!one && ` (${changed.name})`}
            </Typography>
          )}
          {one?.row ? (
            <PanelLink to={registerHref('contractual', { id: one.id })}>
              Se kontraktskjøretøyet
            </PanelLink>
          ) : (
            fleet.agreement && (
              // Kontraktskjøretøy filtered on the agreement: the ones in the user's list.
              <PanelLink
                to={registerHref('contractual', { filters: { usedIn: fleet.agreement.number } })}
              >
                Se kontraktskjøretøyene
              </PanelLink>
            )
          )}
        </PanelBox>
      </PanelSection>
      <PanelSection title="Koblet til flåte">
        {linked ? (
          <>
            <Typography sx={BODY}>
              {linked.name} · {FLEET_DETAILS[linked.id]?.createdBy ?? DASH} · {linked.content.count}{' '}
              kjøretøy
            </Typography>
            <PanelLink to={registerHref('fleets', { id: linked.id })}>Se flåten</PanelLink>
          </>
        ) : (
          <>
            <Typography sx={BODY}>
              Ingen kobling ennå {DASH} {d.supplier ?? 'leverandøren'} har ikke opprettet en flåte
              for avtalen.
            </Typography>
            <PanelLink>Opprett flåte for avtalen</PanelLink>
          </>
        )}
      </PanelSection>
      <PanelSection title="Kravdekning">
        <Typography sx={BODY}>
          {linked
            ? coverage(linked.content.count, total, d.deviations)
            : 'Ingen kjøretøy levert ennå.'}
        </Typography>
        <PanelLink>Se detaljer i full visning</PanelLink>
      </PanelSection>
    </>
  );
}
