import localFont from 'next/font/local';

/*
 * Be Vietnam Pro, kept in the project so that a build never needs the internet.
 * Every script is its own family: the browser downloads only the ones a page uses.
 */
const latin = localFont({
  variable: '--font-latin',
  display: 'swap',
  adjustFontFallback: false,
  preload: true,
  declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD' }],
  src: [
    { path: '../assets/fonts/be-vietnam-pro-400-latin.woff2', weight: '400' },
    { path: '../assets/fonts/be-vietnam-pro-500-latin.woff2', weight: '500' },
    { path: '../assets/fonts/be-vietnam-pro-600-latin.woff2', weight: '600' },
    { path: '../assets/fonts/be-vietnam-pro-700-latin.woff2', weight: '700' },
  ],
});

const vietnamese = localFont({
  variable: '--font-vietnamese',
  display: 'swap',
  adjustFontFallback: false,
  preload: true,
  declarations: [{ prop: 'unicode-range', value: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB' }],
  src: [
    { path: '../assets/fonts/be-vietnam-pro-400-vietnamese.woff2', weight: '400' },
    { path: '../assets/fonts/be-vietnam-pro-500-vietnamese.woff2', weight: '500' },
    { path: '../assets/fonts/be-vietnam-pro-600-vietnamese.woff2', weight: '600' },
    { path: '../assets/fonts/be-vietnam-pro-700-vietnamese.woff2', weight: '700' },
  ],
});

const latinExt = localFont({
  variable: '--font-latin-ext',
  display: 'swap',
  adjustFontFallback: false,
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF' }],
  src: [
    { path: '../assets/fonts/be-vietnam-pro-400-latin-ext.woff2', weight: '400' },
    { path: '../assets/fonts/be-vietnam-pro-500-latin-ext.woff2', weight: '500' },
    { path: '../assets/fonts/be-vietnam-pro-600-latin-ext.woff2', weight: '600' },
    { path: '../assets/fonts/be-vietnam-pro-700-latin-ext.woff2', weight: '700' },
  ],
});

export const fontVariables = [latin, vietnamese, latinExt].map((font) => font.variable).join(' ');
