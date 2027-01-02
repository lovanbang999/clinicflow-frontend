'use client';

import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { StaffPage } from '@/components/clinic/StaffPage';
import { AccountProfileTab } from '@/features/settings/components/account/AccountProfileTab';
import { SecurityTab } from '@/features/settings/components/account/SecurityTab';

export function StaffSettings() {
  const t = useTranslations('receptionistSettings');

  return (
    <StaffPage title={t('title')} subtitle={t('subtitle')}>
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">{t('tabs.account')}</TabsTrigger>
          <TabsTrigger value="security">{t('tabs.security')}</TabsTrigger>
        </TabsList>
        <TabsContent value="account">
          <AccountProfileTab />
        </TabsContent>
        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>
      </Tabs>
    </StaffPage>
  );
}
