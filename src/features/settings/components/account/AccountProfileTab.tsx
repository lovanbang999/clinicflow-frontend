'use client';

import React, { useEffect, useState } from 'react';
import { Panel } from '@/components/core/Panel';
import { TextField } from '@/components/core/fields';
import { Button } from '@/components/core/Button';
import { useTranslations } from 'next-intl';
import { useProfile } from '@/features/auth/hooks/useProfile';
import { UpdateProfileDto } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

export function AccountProfileTab() {
  const t = useTranslations('receptionistSettings.account');
  const { user, isLoading, fetchProfile, updateProfile } = useProfile();
  const [formData, setFormData] = useState<UpdateProfileDto>({});
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        const profile = await fetchProfile();
        setFormData({
          fullName: profile?.fullName ?? '',
          phone: profile?.phone ?? '',
          address: profile?.address ?? '',
        });
      } catch {
        // Error handled in hook toast
      } finally {
        setInitialLoading(false);
      }
    };
    init();
  }, [fetchProfile]);

  const change = (part: UpdateProfileDto) => setFormData((prev) => ({ ...prev, ...part }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile(formData);
    } catch {
      // Error handled in hook toast
    }
  };

  if (initialLoading) return <Skeleton className="h-80 rounded-2xl" />;

  return (
    <Panel title={t('title')}>
      <p className="mb-5 text-muted-foreground">{t('desc')}</p>
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label={t('fullName')}
            placeholder={t('fullNamePlaceholder')}
            value={formData.fullName ?? ''}
            onValueChange={(fullName) => change({ fullName })}
            required
          />
          <TextField
            label={t('phone')}
            type="tel"
            placeholder={t('phonePlaceholder')}
            value={formData.phone ?? ''}
            onValueChange={(phone) => change({ phone })}
            required
          />
          <TextField
            label={t('address')}
            placeholder={t('addressPlaceholder')}
            value={formData.address ?? ''}
            onValueChange={(address) => change({ address })}
          />
          <TextField
            label={t('email')}
            value={user?.email ?? ''}
            onValueChange={() => {}}
            disabled
          />
        </div>
        <Button type="submit" isBusy={isLoading} className="mt-5">
          {t(isLoading ? 'savingBtn' : 'saveBtn')}
        </Button>
      </form>
    </Panel>
  );
}
