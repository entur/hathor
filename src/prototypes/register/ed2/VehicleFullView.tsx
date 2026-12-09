/**
 * Where "Åpne i full visning" leads: the vehicle's own page (sketch 11). Not built in the
 * prototype yet, so a placeholder that says so and leads back. Its own address, so the link
 * is real and Back returns to the panel.
 */
import { ButtonBase, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { RegisterRow } from '../registerData.ts';
import { P } from '../../../components/register/registerStyle.ts';
import { PANEL_LINK_SX } from '../../../components/register/panelStyle.ts';

/**
 * The full view's placeholder.
 *
 * @param {{ vehicle?: RegisterRow }} props the vehicle, or nothing when the address names none
 * @returns {JSX.Element} the page
 */
export function VehicleFullView({ vehicle }: { vehicle?: RegisterRow }) {
  const back = vehicle ? `/register?id=${encodeURIComponent(vehicle.id)}` : '/register';
  return (
    <Stack sx={{ gap: 2, color: P.text, alignItems: 'flex-start' }}>
      <ButtonBase component={RouterLink} to={back} sx={PANEL_LINK_SX}>
        ← Tilbake til Registeret
      </ButtonBase>
      <Typography component="h1" sx={{ fontSize: 28, lineHeight: '41px', fontWeight: 600 }}>
        {vehicle ? vehicle.registrationNumber : 'Fant ikke kjøretøyet'}
      </Typography>
      <Typography sx={{ color: P.textSubdued }}>
        {vehicle
          ? 'Full visning av kjøretøyet (skisse 11) er ikke bygd i prototypen ennå.'
          : 'Adressen peker ikke på et kjøretøy i registeret. Gå tilbake og velg et fra listen.'}
      </Typography>
    </Stack>
  );
}
