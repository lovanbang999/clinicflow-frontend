'use client';

import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

/** Short messages after an action. Colours come from the tokens in globals.css. */
export function Toaster() {
  const t = useTranslations('ui');
  const { theme } = useTheme();

  return (
    <Sonner
      position="top-center"
      theme={theme as ToasterProps['theme']}
      closeButton
      visibleToasts={3}
      containerAriaLabel={t('notifications.open')}
      toastOptions={{
        closeButtonAriaLabel: t('close'),
        style: {
          background: 'var(--card)',
          color: 'var(--foreground)',
          border: 0,
          borderRadius: 20,
          boxShadow: 'var(--elevation-float)',
          fontFamily: 'inherit',
          fontSize: 15,
        },
        classNames: {
          description: 'text-muted-foreground!',
          success: '[&_[data-icon]]:text-done',
          error: '[&_[data-icon]]:text-destructive',
          warning: '[&_[data-icon]]:text-warn',
          info: '[&_[data-icon]]:text-live',
        },
      }}
    />
  );
}
