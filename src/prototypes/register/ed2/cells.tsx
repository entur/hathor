/** Cells of the register views (`views.tsx`): two-line values, the fleet kind badge,
 *  "Koblet til" and "Brukes i". Components only, so fast refresh keeps working. */
import type { ReactNode } from 'react';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import { CAN_HOVER, ring } from '../../../theme/createThemeFromConfig.ts';
import type { ContractRow, FleetRow } from '../registerData.ts';
import { P } from '../../../components/register/registerStyle.ts';
import { contractFleetsText } from './fleetActions.ts';
import { useRowOpen } from '../../../components/register/rowOpen.ts';

/**
 * The row's way into its details panel (sketch 10): the registration number as a button, so
 * the panel opens by keyboard too, not only by clicking the row (Aksel Table: a row click
 * alone is not keyboard accessible). Its name holds the visible text (WCAG 2.5.3);
 * `aria-expanded` says whether its panel is open.
 */
export function OpenRowButton({ id, text }: { id: string; text: string }) {
  const rowOpen = useRowOpen();
  // Medium: the number people know the vehicle by stands out in the row (squint test).
  if (!rowOpen)
    return (
      <Box component="span" sx={{ fontWeight: 500 }}>
        {text}
      </Box>
    );
  const isOpen = rowOpen.openId === id;
  return (
    <ButtonBase
      data-open-id={id}
      aria-label={`Vis detaljer for ${text}`}
      aria-expanded={isOpen}
      aria-controls={isOpen ? rowOpen.panelId : undefined}
      onClick={() => rowOpen.open(id)}
      sx={{
        font: 'inherit',
        fontWeight: 500,
        color: 'inherit',
        // A button centres its text; a long name that wraps stays left, as the column does.
        textAlign: 'left',
        borderRadius: '2px',
        '&.Mui-focusVisible': ring(P.text, 2),
        [CAN_HOVER]: { '&:hover': { textDecoration: 'underline' } },
      }}
    >
      {text}
    </ButtonBase>
  );
}

/** One line, centred in the row like the two-line cells. */
export function CentredText({
  text,
  subdued = false,
  strong = false,
}: {
  /** Text, or the row's open button around it. */
  text: ReactNode;
  subdued?: boolean;
  /** Medium, for a name; Regular otherwise (sketches 02, 17). */
  strong?: boolean;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: strong ? 500 : 400,
          color: subdued ? P.textSubdued : P.text,
        }}
      >
        {text}
      </Typography>
    </Box>
  );
}

/** A cell of two lines: the value, and a smaller subdued line under it (an id, a number). */
export function TwoLines({
  main,
  sub,
  strong = false,
}: {
  main: string;
  sub?: string;
  /** Medium first line, for a name; Regular otherwise (sketches 02, 17). */
  strong?: boolean;
}) {
  return (
    <Stack sx={{ justifyContent: 'center', gap: '2px', height: '100%', minWidth: 0 }}>
      <Typography
        sx={{ fontSize: 14, lineHeight: '20px', fontWeight: strong ? 500 : 400, color: P.text }}
      >
        {main}
      </Typography>
      {sub && (
        <Typography
          // Wraps rather than cuts: the row has room for a third line (sketch 17, Brukes i).
          sx={{
            fontSize: 12,
            lineHeight: '17px',
            fontWeight: 400,
            color: P.textSubdued,
            whiteSpace: 'normal',
          }}
        >
          {sub}
        </Typography>
      )}
    </Stack>
  );
}

/** The fleet's kind as a badge: contract fleets in the sketch's yellow, fleets in lavender. */
export function KindBadge({ kind }: { kind: FleetRow['kind'] }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
      <Box
        component="span"
        sx={{
          px: '10px',
          py: '3px',
          borderRadius: '12px',
          fontSize: 12,
          lineHeight: '17px',
          // Regular: the fleet's name, not its kind, stands out in the row (squint test).
          fontWeight: 400,
          color: P.text,
          bgcolor: kind === 'Kontraktsflåte' ? P.contractWeak : P.primaryWeak,
        }}
      >
        {kind}
      </Box>
    </Box>
  );
}

/** "Koblet til": the fleet on the other side of the agreement, or why there is none — and,
 *  where it can be made, a button to make it. */
export function LinkCell({ link }: { link: FleetRow['link'] }) {
  if ('to' in link) {
    return (
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', height: '100%' }}>
        <LinkIcon sx={{ fontSize: 16, color: P.text }} aria-hidden />
        <TwoLines main={link.to} sub={`${link.kind} · ${link.owner}`} strong />
      </Stack>
    );
  }
  return (
    <Stack sx={{ justifyContent: 'center', height: '100%' }}>
      <Typography sx={{ fontSize: 12, lineHeight: '17px', color: P.textSubdued }}>
        {link.none}
      </Typography>
      {link.action && (
        // A real button that does nothing yet in the prototype, as "Ny flåte" above.
        <ButtonBase
          sx={{
            alignSelf: 'flex-start',
            // Text that flows: wrapped, it stays left and the arrow stays with the last word.
            display: 'block',
            textAlign: 'left',
            mt: '2px',
            fontSize: 14,
            lineHeight: '20px',
            fontWeight: 500,
            color: P.text,
            [CAN_HOVER]: { '&:hover': { textDecoration: 'underline' } },
          }}
        >
          {link.action}
          <span aria-hidden="true">&nbsp;→</span>
        </ButtonBase>
      )}
    </Stack>
  );
}

/** "Hovedkrav": the requirements joined by " · ", each kept whole when the cell wraps. The
 *  data stays plain text, so search still finds "Euro VI". */
export function RequirementsCell({ requirements }: { requirements: string }) {
  const parts = requirements.split(' · ');
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
      <Typography sx={{ fontSize: 14, lineHeight: '20px', color: P.text, whiteSpace: 'normal' }}>
        {parts.map((part, i) => (
          <span key={i}>
            <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
              {part}
            </Box>
            {i < parts.length - 1 && ' · '}
          </span>
        ))}
      </Typography>
    </Box>
  );
}

/** "Brukes i": how many contract fleets, in which agreements — or not in use. */
export function UsedInCell({ usedIn }: { usedIn: ContractRow['usedIn'] }) {
  if (!usedIn) return <CentredText text="Ikke i bruk" />;
  const fleets = contractFleetsText(usedIn.fleets);
  const others = usedIn.others ? ` + ${usedIn.others} du ikke er part i` : '';
  return <TwoLines main={fleets} sub={`${usedIn.agreements.join(', ')}${others}`} />;
}
