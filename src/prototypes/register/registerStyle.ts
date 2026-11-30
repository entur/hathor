/**
 * The sketch's values (v7, Figma variables `farge/*`, `radius/*`), scoped to the prototype.
 * Where they differ from hathor's theme, the theme is the product's and these are the
 * sketch's: a difference here is a question for the theme, not a fix to it.
 */
export const P = {
  page: '#f6f6f9', // farge/side
  surface: '#ffffff', // farge/flate
  muted: '#f2f5f7', // farge/dempet: table header, "+N" fleets
  text: '#181c56', // farge/tekst (Linje Text/Accent)
  textSubdued: '#626493', // farge/tekst-svak
  borderLight: '#d9dae8', // farge/kant-lys: table card, segment track, panel border, dividers
  border: '#b3b4bd', // farge/kant: row lines, filter chips
  borderStrong: '#8284ab', // farge/kant-sterk: checkboxes, field border
  primaryWeak: '#d9ddf2', // farge/primær-svak: fleet chips
  chipRadius: 16, // radius/brikke
  controlRadius: 8, // radius/kontroll
  controlRadiusSmall: 6, // radius/kontroll-liten
} as const;
