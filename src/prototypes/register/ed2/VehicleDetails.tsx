/**
 * A vehicle in the details panel (sketch 10): its own fields, its model, its fleets and its
 * history. "Legg i flåte" and "Fjern" change its fleets (sketches 12, 12b), with Undo
 * (12c); "Åpne i full visning" is a real link; the other buttons do nothing yet.
 */
import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material';
import i18next from 'i18next';
import { Link as RouterLink } from 'react-router-dom';
import { transportModeLabelKey } from '../../../data/netex/transportMode.ts';
import { norwegianDate, type RegisterFleet, type RegisterRow } from '../registerData.ts';
import { P } from '../registerStyle.ts';
import type { FleetMode, FleetStatus } from './fleetActions.ts';
import { FleetBadge } from './FleetChips.tsx';
import { FleetAction } from './FleetPicker.tsx';
import { PANEL_LINK_SX, SMALL_BUTTON_SX, vehiclePath } from './panelStyle.ts';
import { PanelSection, SidePanel } from './SidePanel.tsx';
import { StatusLine } from './StatusLine.tsx';

/** A week before an ISO date: when the prototype says the vehicle was registered. */
const weekBefore = (iso: string) =>
  new Date(Date.parse(iso) - 7 * 86_400_000).toISOString().slice(0, 10);

const SMALL = { fontSize: 12, lineHeight: '17px' } as const;

/** Newest first: the fleets it was put in, then when it was registered (into its last fleet). */
const historyOf = (v: RegisterRow): string[] => {
  const registered = norwegianDate(weekBefore(v.changed));
  const changed = norwegianDate(v.changed);
  const last = v.fleets.at(-1);
  if (!last) return [`${registered} – ${v.owner} registrerte kjøretøyet`];
  return [
    ...v.fleets.slice(0, -1).map(f => `${changed} – ${v.owner} la kjøretøyet i ${f.name}`),
    `${registered} – ${v.owner} registrerte kjøretøyet og la det i ${last.name}`,
  ];
};

export interface VehicleDetailsProps {
  id: string;
  vehicle: RegisterRow;
  /** How many of the user's vehicles share its model. */
  modelCount: number;
  onClose: () => void;
  fullWidth: boolean;
  /** How many vehicles each fleet holds now ("Legg i flåte"). */
  counts: ReadonlyMap<string, number>;
  /** The last change made in the panel, with Undo. */
  status: FleetStatus | null;
  /** Its fleets changed; `focus` says where focus goes after (see {@link FleetStatus}). */
  onChange: (mode: FleetMode, fleets: RegisterFleet[], focus?: FleetStatus['focus']) => void;
}

/**
 * The vehicle's panel.
 *
 * @param {VehicleDetailsProps} props the vehicle, its model's use and the panel's state
 * @returns {JSX.Element} the panel
 */
export function VehicleDetails({
  id,
  vehicle: v,
  modelCount,
  onClose,
  fullWidth,
  counts,
  status,
  onChange,
}: VehicleDetailsProps) {
  const mode = i18next.t(transportModeLabelKey(v.transportMode));
  const fields: [string, string][] = [
    ['Driftsnr.', v.operationalNumber],
    ['Understellsnr.', v.chassisNumber],
    ['Byggedato', norwegianDate(v.buildDate)],
    ['Registreringsdato', norwegianDate(v.registrationDate)],
    ['Eier', v.owner],
    ['Beskrivelse', '–'],
  ];
  return (
    <SidePanel
      id={id}
      title={v.registrationNumber}
      subtitle={`${mode} ${v.operationalNumber}  ·  ${v.model.name}`}
      meta={v.id}
      onClose={onClose}
      fullWidth={fullWidth}
      actions={
        <>
          <Button variant="outlined" size="small" sx={SMALL_BUTTON_SX}>
            Rediger kjøretøy
          </Button>
          <FleetAction
            mode="add"
            vehicles={[v]}
            counts={counts}
            onChange={onChange}
            headingAs="h3"
            // From the panel's left edge: under the button it would run off the screen.
            underButton={false}
          />
          <ButtonBase component={RouterLink} to={vehiclePath(v.id)} sx={PANEL_LINK_SX}>
            Åpne i full visning<span aria-hidden="true">&nbsp;→</span>
          </ButtonBase>
        </>
      }
    >
      <PanelSection title="Kjøretøy">
        {/* A description list: each label is tied to its value (WCAG 1.3.1). */}
        <Box
          component="dl"
          sx={{
            display: 'grid',
            // Label beside value, as the sketch; stacked on a narrow screen (WCAG 1.4.10).
            gridTemplateColumns: { xs: '1fr', sm: '170px 1fr' },
            columnGap: '12px',
            rowGap: '8px',
            m: 0,
            fontSize: 14,
            lineHeight: '20px',
            '& dt': { color: P.textSubdued },
            '& dd': { m: 0, mb: { xs: 1, sm: 0 }, color: P.text, overflowWrap: 'anywhere' },
          }}
        >
          {fields.map(([label, value]) => (
            <Box key={label} sx={{ display: 'contents' }}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </Box>
          ))}
        </Box>
      </PanelSection>

      <PanelSection title="Modell">
        <Stack sx={{ gap: '6px', bgcolor: P.muted, borderRadius: '8px', px: 2, py: '14px' }}>
          <Typography sx={{ fontSize: 16, lineHeight: '23px', fontWeight: 600 }}>
            {v.model.name}
          </Typography>
          <Typography sx={{ ...SMALL, fontWeight: 500, color: P.textSubdued }}>
            Modell-ID: {v.model.id}
          </Typography>
          <Typography sx={{ fontSize: 14, lineHeight: '20px' }}>{v.model.summary}</Typography>
          <Typography sx={{ ...SMALL, color: P.textSubdued }}>
            Brukes av {modelCount} av dine kjøretøy
          </Typography>
          <Stack direction="row" sx={{ gap: '20px', flexWrap: 'wrap' }}>
            <ButtonBase sx={PANEL_LINK_SX}>Alle modellopplysninger</ButtonBase>
            <ButtonBase sx={PANEL_LINK_SX}>Endre modell</ButtonBase>
            <ButtonBase sx={PANEL_LINK_SX}>
              Setekart<span aria-hidden="true">&nbsp;→</span>
            </ButtonBase>
          </Stack>
        </Stack>
      </PanelSection>

      <PanelSection title={`Flåter (${v.fleets.length})`}>
        {status && <StatusLine status={status} />}
        {v.fleets.length === 0 ? (
          <Typography sx={{ fontSize: 14, lineHeight: '20px', color: P.textSubdued }}>
            Kjøretøyet er ikke med i noen flåte.
          </Typography>
        ) : (
          <Stack component="ul" sx={{ gap: '12px', m: 0, p: 0, listStyle: 'none' }}>
            {v.fleets.map(f => (
              <Stack
                component="li"
                key={f.name}
                direction="row"
                sx={{
                  gap: '12px',
                  pt: '6px',
                  pb: '10px',
                  borderBottom: `1px solid ${P.borderLight}`,
                }}
              >
                <Stack sx={{ gap: '4px', flex: 1, minWidth: 0, alignItems: 'flex-start' }}>
                  <FleetBadge name={f.name} />
                  <Typography sx={{ ...SMALL, color: P.textSubdued }}>{f.detail}</Typography>
                  {f.meetsRequirements && (
                    <Stack direction="row" sx={{ gap: '6px', alignItems: 'center' }}>
                      {/* The words carry the status; the dot only repeats it (WCAG 1.4.1). */}
                      <Box
                        aria-hidden
                        sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: P.success }}
                      />
                      <Typography sx={{ ...SMALL, fontWeight: 500 }}>Oppfyller kravene</Typography>
                    </Stack>
                  )}
                </Stack>
                <ButtonBase
                  aria-label={`Fjern ${v.registrationNumber} fra ${f.name}`}
                  // Undoable, so no question first; the button goes with its fleet, so focus
                  // moves to Undo.
                  onClick={() => onChange('remove', [f], 'undo')}
                  sx={{ ...PANEL_LINK_SX, alignSelf: 'flex-start' }}
                >
                  Fjern
                </ButtonBase>
              </Stack>
            ))}
          </Stack>
        )}
      </PanelSection>

      <PanelSection title="Historikk">
        <Stack component="ul" sx={{ gap: '12px', m: 0, p: 0, listStyle: 'none' }}>
          {historyOf(v).map(line => (
            <Typography component="li" key={line} sx={{ fontSize: 14, lineHeight: '20px' }}>
              {line}
            </Typography>
          ))}
        </Stack>
      </PanelSection>
    </SidePanel>
  );
}
