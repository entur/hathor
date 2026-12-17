/**
 * A contractual vehicle in the details panel (sketch 17b): what it is, every requirement, the
 * contract fleets that use it and its history. A contract fleet links to its own panel; the
 * buttons that edit or open a full view do nothing yet.
 */
import EditIcon from '@mui/icons-material/Edit';
import { Button, Typography } from '@mui/material';
import { CONTRACT_DETAILS, FLEET_DETAILS } from '../panelData.ts';
import { modeText, norwegianDate, type ContractRow, type FleetRow } from '../registerData.ts';
import { contractFleetsText } from './fleetActions.ts';
import { BODY, DASH, SMALL, SMALL_BUTTON_SX } from '../../../components/register/panelStyle.ts';
import { registerHref } from './registerHref.ts';
import {
  FieldList,
  PanelBox,
  PanelLines,
  PanelLink,
  PanelSection,
  SidePanel,
} from '../../../components/register/SidePanel.tsx';

export interface ContractDetailsProps {
  id: string;
  contract: ContractRow;
  /** Every fleet: the contract fleets that ask for this one are found among them. */
  fleets: readonly FleetRow[];
  onClose: () => void;
  fullWidth: boolean;
}

/**
 * The contractual vehicle's panel.
 *
 * @param {ContractDetailsProps} props the contractual vehicle, the fleets, and the panel's state
 * @returns {JSX.Element} the panel
 */
export function ContractDetails({
  id,
  contract: c,
  fleets,
  onClose,
  fullWidth,
}: ContractDetailsProps) {
  const d = CONTRACT_DETAILS[c.id];
  // "Brukes i" is said once, in its own section, not again among the fields (sketch 17b has both).
  const fields = [
    ['Transportmodus', modeText(c.transportMode)],
    ['Eier', c.owner],
    ['Opprettet', d ? norwegianDate(d.created) : DASH],
    ['Sist endret', `${norwegianDate(c.changed)} av ${c.changedBy}`],
    ['Lengde (maks)', d?.maxLength ?? DASH],
    ['Beskrivelse', d?.description ?? DASH],
  ] as const;
  const usedIn = fleets.flatMap(f => {
    const asked = FLEET_DETAILS[f.id]?.contractVehicles?.find(cv => cv.id === c.id);
    return asked ? [{ fleet: f, count: asked.count }] : [];
  });
  const others = c.usedIn?.others ?? 0;
  const inAll = usedIn.length + others;

  return (
    <SidePanel
      id={id}
      title={c.name}
      subtitle="Kontraktskjøretøy"
      meta={c.id}
      onClose={onClose}
      fullWidth={fullWidth}
      actions={
        <>
          <Button
            variant="outlined"
            size="small"
            startIcon={<EditIcon aria-hidden />}
            sx={SMALL_BUTTON_SX}
          >
            Rediger kontraktskjøretøy
          </Button>
          <PanelLink strong>Åpne i full visning</PanelLink>
        </>
      }
    >
      <PanelSection title="Om kontraktskjøretøyet">
        <FieldList fields={fields} />
      </PanelSection>
      <PanelSection title="Krav">
        {/* No name over the list: the panel's title says it already (sketch 17b repeats it). */}
        <PanelBox>
          <Typography sx={SMALL}>Felt uten verdi er ikke krav</Typography>
          <Typography sx={BODY}>{d?.requirements ?? c.requirements}</Typography>
        </PanelBox>
      </PanelSection>
      <PanelSection title={inAll ? `Brukes i ${contractFleetsText(inAll)}` : 'Brukes i'}>
        {inAll === 0 && <Typography sx={BODY}>Brukes ikke i noen kontraktsflåte ennå.</Typography>}
        {usedIn.map(({ fleet, count }) => (
          <PanelLink key={fleet.id} to={registerHref('fleets', { id: fleet.id })}>
            {fleet.name} · {fleet.agreement?.number ?? 'ingen avtale'} · {count} stk
          </PanelLink>
        ))}
        {others > 0 && (
          <Typography sx={BODY}>
            +{contractFleetsText(others)} i en avtale du ikke er part i
          </Typography>
        )}
      </PanelSection>
      {d && (
        <PanelSection title="Historikk">
          <PanelLines lines={d.history} />
          <PanelLink>Se detaljer i full visning</PanelLink>
        </PanelSection>
      )}
    </SidePanel>
  );
}
