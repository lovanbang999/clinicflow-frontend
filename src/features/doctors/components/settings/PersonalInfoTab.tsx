'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FloppyDiskIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';

interface PersonalInfoTabProps {
  fullName: string;
  setFullName: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  email: string;
  onSave: () => void;
  savingProfile: boolean;
  isLoading: boolean;
}

export function PersonalInfoTab({
  fullName,
  setFullName,
  phone,
  setPhone,
  email,
  onSave,
  savingProfile,
  isLoading,
}: PersonalInfoTabProps) {
  const t = useTranslations('doctorSettings.personal');

  return (
    <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-4">
      <h2 className="text-sm font-bold text-muted-ink uppercase tracking-wider">{t('title')}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">{t('fullName')}</label>
          <Input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-10 rounded-xl"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">{t('phone')}</label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-10 rounded-xl"
            placeholder={t('phonePlaceholder')}
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">{t('email')}</label>
          <Input
            value={email}
            disabled
            className="h-10 rounded-xl bg-surface text-muted-foreground"
          />
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <Button
          onClick={onSave}
          disabled={savingProfile || isLoading}
          className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer gap-2 rounded-xl"
        >
          <FloppyDiskIcon size={16} />
          {savingProfile ? t('saving') : t('saveBtn')}
        </Button>
      </div>
    </div>
  );
}
