'use client';

import { ThemeProvider as NextThemes } from 'next-themes';

/**
 * next-themes sets the theme with a script before the first paint. Only the page from the server needs it.
 * A language switch renders it again in the browser, where React reports an error for a script that cannot
 * run, so there it is marked as plain data.
 */
const SCRIPT_PROPS = typeof window === 'undefined' ? undefined : { type: 'application/json' };

/** Light unless the person chooses otherwise. Sets `data-theme` on <html>. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes
      attribute="data-theme"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
      storageKey="sclinic-theme"
      scriptProps={SCRIPT_PROPS}
    >
      {children}
    </NextThemes>
  );
}
