'use client';

import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { DesktopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import { Icon } from '@/components/ui/icon';
import { SegmentedControl } from '@/components/ui/segmented-control';

const THEMES = [
  { value: 'light', icon: SunIcon },
  { value: 'dark', icon: MoonIcon },
  { value: 'system', icon: DesktopIcon },
] as const;

type Theme = (typeof THEMES)[number]['value'];

/** `compact` shows icons only, for menus. Needs the browser: do not render it on the server. */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('ui.theme');
  const { theme, setTheme } = useTheme();
  const current = (theme ?? 'light') as Theme;

  return (
    <SegmentedControl<Theme>
      label={t('label')}
      value={current}
      onValueChange={setTheme}
      options={THEMES.map(({ value, icon }) => ({
        value,
        label: (
          <span className="flex items-center gap-2">
            <Icon icon={icon} size={18} active={value === current} label={compact ? t(value) : undefined} />
            {!compact && t(value)}
          </span>
        ),
      }))}
    />
  );
}
