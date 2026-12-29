'use client';

import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { ThemeSwitch } from '@/components/shared/ThemeSwitch';

export default function PatientSettingsPage() {
  const t = useTranslations('patientOverview');
  const tUi = useTranslations('ui');

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-bold">{t('settings')}</h1>
      <p className="mt-1 text-muted-foreground">{t('settingsSubtitle')}</p>
      <div className="mt-6 divide-y divide-border rounded-2xl bg-card px-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <h2 className="font-semibold">{tUi('theme.label')}</h2>
          <ThemeSwitch />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <h2 className="font-semibold">{tUi('language.label')}</h2>
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
