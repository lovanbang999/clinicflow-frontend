'use client';

import { ThemeProvider as NextThemes } from 'next-themes';

/** Light unless the person chooses otherwise. Sets `data-theme` on <html>. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes
      attribute="data-theme"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
      storageKey="sclinic-theme"
    >
      {children}
    </NextThemes>
  );
}
