/**
 * The sketch's values (v7, Figma variables `farge/*`, `radius/*`), scoped to the prototype.
 * Where the sketch matches the theme, the theme's constant is used; the literals left are
 * where the sketch differs — a question for the theme, not a fix to it.
 */
import {
  ACCENT,
  BUTTON_RADIUS_PX,
  BUTTON_RADIUS_SMALL_PX,
  FIELD_BORDER,
  HOVER_FILL,
} from '../../theme/createThemeFromConfig.ts';

export const P = {
  page: '#f6f6f9', // farge/side
  surface: '#ffffff', // farge/flate
  muted: '#f2f5f7', // farge/dempet: table header, "+N" fleets
  text: ACCENT, // farge/tekst (Linje Text/Accent)
  textSubdued: '#626493', // farge/tekst-svak
  borderLight: '#d9dae8', // farge/kant-lys: table card, segment track, panel border, dividers
  border: '#b3b4bd', // farge/kant: row lines, filter chips
  borderStrong: FIELD_BORDER, // farge/kant-sterk: checkboxes, field border
  primaryWeak: HOVER_FILL, // farge/primær-svak: fleet chips, the Flåte badge
  contractWeak: '#fff4db', // farge/advarsel-svak: the Kontraktsflåte badge (sketch 02)
  success: '#1a8e60', // the status dot "Oppfyller kravene" (sketch 10)
  chipRadius: 16, // radius/brikke
  controlRadius: BUTTON_RADIUS_PX, // radius/kontroll
  controlRadiusSmall: BUTTON_RADIUS_SMALL_PX, // radius/kontroll-liten
} as const;
