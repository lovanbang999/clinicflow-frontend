'use client';

import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';
import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import { Icon } from '@/components/core/Icon';
import { SegmentedControl } from '@/components/core/SegmentedControl';

const THEMES = [
  { value: 'light', icon: SunIcon },
  { value: 'dark', icon: MoonIcon },
] as const;

type Theme = (typeof THEMES)[number]['value'];

/** `compact` shows icons only, for menus. Needs the browser: do not render it on the server. */
export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('ui.theme');
  // The resolved one: a browser may still remember "same as device" from before
  const { resolvedTheme, setTheme } = useTheme();
  const current: Theme = resolvedTheme === 'dark' ? 'dark' : 'light';

  return (
    <SegmentedControl<Theme>
      label={t('label')}
      value={current}
      onValueChange={setTheme}
      options={THEMES.map(({ value, icon }) => ({
        value,
        label: (
          <span className="flex items-center gap-2">
            <Icon
              icon={icon}
              size={18}
              active={value === current}
              label={compact ? t(value) : undefined}
            />
            {!compact && t(value)}
          </span>
        ),
      }))}
    />
  );
}
