/** The details panel's shared values (sketch 10), apart from its components so fast refresh
 *  keeps working. */
import { CAN_HOVER, ring } from '../../../theme/createThemeFromConfig.ts';
import { P } from '../registerStyle.ts';

/** The sketch's panel width. */
export const PANEL_PX = 480;

/** A text action in the panel (sketch: "Åpne i full visning →", "Endre modell", "Fjern"). */
export const PANEL_LINK_SX = {
  font: 'inherit',
  fontSize: 14,
  lineHeight: '20px',
  fontWeight: 500,
  color: P.text,
  borderRadius: '2px',
  textDecoration: 'none',
  '&.Mui-focusVisible, &:focus-visible': ring(P.text, 2),
  [CAN_HOVER]: { '&:hover': { textDecoration: 'underline' } },
} as const;

/** The full view's address (sketch 11), outside the register's list. */
export const vehiclePath = (id: string) => `/register/kjoretoy/${encodeURIComponent(id)}`;
