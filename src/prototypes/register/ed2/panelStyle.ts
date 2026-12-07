/** The details panel's shared values (sketch 10), apart from its components so fast refresh
 *  keeps working. */
import { CAN_HOVER, ring } from '../../../theme/createThemeFromConfig.ts';
import { P } from '../registerStyle.ts';

/** What the panel shows for a value it does not have. */
export const DASH = '–';

/** The panel's text sizes (sketch 10, 02b, 17b): running text, the small grey line, a box's
 *  title. Regular weight, as the panel's text; a caller adds Medium where the sketch has it. */
export const BODY = { fontSize: 14, lineHeight: '20px', fontWeight: 400 } as const;
export const SMALL = {
  fontSize: 12,
  lineHeight: '17px',
  fontWeight: 400,
  color: P.textSubdued,
} as const;
export const BOX_TITLE = { fontSize: 16, lineHeight: '23px', fontWeight: 600 } as const;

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

/** The small buttons (sketches 10, 12): the theme's small outlined button, 32 px, on white;
 *  filled while its panel is open, as the sketch shows the pressed one. */
export const SMALL_BUTTON_SX = {
  height: 32,
  // The theme's small button pads 18; the sketch 14 inside its 2 px border.
  px: '14px !important',
  bgcolor: P.surface,
  whiteSpace: 'nowrap',
} as const;

/** A small panel over the page (Velg kolonner, Legg i flåte): white, a light border and a
 *  soft shadow. Each sets its own radius, as its sketch. */
export const POPUP_SX = {
  bgcolor: P.surface,
  color: P.text,
  border: `1px solid ${P.borderLight}`,
  boxShadow: '0 8px 24px rgba(15, 20, 31, 0.16)',
} as const;

/** The sketches' checkbox: a 20 px box, kant-sterk border, ticked in primær; locked, faded. */
export const CHECKBOX_SX = {
  p: 0,
  color: P.borderStrong,
  '&.Mui-checked': { color: P.text },
  '&.Mui-disabled.Mui-checked': { color: P.text, opacity: 0.45 },
  '& svg': { fontSize: 20 },
} as const;

/** The full view's address (sketch 11), outside the register's list. */
export const vehiclePath = (id: string) => `/register/kjoretoy/${encodeURIComponent(id)}`;

/** The filled small button: the same size, in primær (the theme keeps its 2 px border,
 *  clear), so a button is as wide open as closed. */
export const SMALL_FILLED_SX = { ...SMALL_BUTTON_SX, bgcolor: P.text } as const;
