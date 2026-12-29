'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BellRingingIcon, BuildingsIcon, CalendarDotsIcon, FloppyDiskIcon, ShieldWarningIcon, SquaresFourIcon } from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAdminSettings } from '@/features/settings/hooks/useAdminSettings';
import { BookingRulesTab } from '@/features/settings/components/BookingRulesTab';
import { ClinicProfileTab } from '@/features/settings/components/ClinicProfileTab';
import { NotificationsTab } from '@/features/settings/components/NotificationsTab';
import { SecurityTab } from '@/features/settings/components/account/SecurityTab';

export default function AdminSystemConfigPage() {
  const t = useTranslations('adminSettings');
  const { 
    settings, 
    loading, 
    saving, 
    updateClinicProfile, 
    updateBookingRules, 
    updateNotifications 
  } = useAdminSettings();

  if (loading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-12 w-full max-w-md rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="p-8 mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <SquaresFourIcon className="w-8 h-8 text-primary" />
            {t('title')}
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            {t('subtitle')}
          </p>
        </div>
      </div>

      <Tabs defaultValue="clinic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:max-w-3xl h-auto p-1 bg-muted backdrop-blur-md rounded-2xl overflow-hidden shadow-sm">
          <TabsTrigger 
            value="clinic" 
            className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <BuildingsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('clinicProfile')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="booking" 
            className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:text-done data-[state=active]:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <CalendarDotsIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('bookingRules')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="notifications" 
            className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:text-warn data-[state=active]:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <BellRingingIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('notifications')}</span>
          </TabsTrigger>
          <TabsTrigger 
            value="security" 
            className="rounded-xl py-3 data-[state=active]:bg-card data-[state=active]:text-muted-ink data-[state=active]:shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <ShieldWarningIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{t('security')}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="clinic" className="animate-in fade-in zoom-in-95 duration-500">
          <ClinicProfileTab 
            data={settings.clinic} 
            onSave={updateClinicProfile} 
            loading={saving} 
          />
        </TabsContent>

        <TabsContent value="booking" className="animate-in fade-in zoom-in-95 duration-500">
          <BookingRulesTab 
            data={settings.booking} 
            onSave={updateBookingRules} 
            loading={saving} 
          />
        </TabsContent>

        <TabsContent value="notifications" className="animate-in fade-in zoom-in-95 duration-500">
          <NotificationsTab 
            data={settings.notification} 
            onSave={updateNotifications} 
            loading={saving} 
          />
        </TabsContent>

        <TabsContent value="security" className="animate-in fade-in zoom-in-95 duration-500">
          <SecurityTab />
        </TabsContent>
      </Tabs>
      
      {/* Aesthetic Footer Note */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-4 opacity-50">
        <FloppyDiskIcon className="w-3 h-3" />
        <span>{t('securityNoticeDesc')}</span>
      </div>
    </div>
  );
}
