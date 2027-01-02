'use client';

import { useTranslations } from 'next-intl';
import {
  CalendarDotsIcon,
  DropIcon,
  FingerprintIcon,
  PhoneIcon,
  UserIcon,
  WarningCircleIcon,
} from '@phosphor-icons/react';
import { Badge } from '@/components/ui/badge';
import { SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useFormat } from '@/hooks/useFormat';
import type { PatientHistoryResponse } from '@/features/medical-records/api/medical-records';
import type { DoctorPatientSummary } from '@/types';

interface PatientDrawerHeaderProps {
  patient: (Pick<DoctorPatientSummary, 'id' | 'fullName'> & { patientCode?: string }) | null;
  profile: PatientHistoryResponse['patientProfile'] | undefined;
}

export function PatientDrawerHeader({ patient, profile }: PatientDrawerHeaderProps) {
  const t = useTranslations('doctorPatients');
  const tEmr = useTranslations('emr');
  const formats = useFormat();

  const fullName = profile?.fullName || patient?.fullName || '';
  const patientCode = profile?.patientCode || patient?.patientCode || '—';
  const genderLabel =
    profile?.gender === 'MALE'
      ? t('gender.male')
      : profile?.gender === 'FEMALE'
        ? t('gender.female')
        : t('gender.other');

  return (
    <SheetHeader className="relative block shrink-0 overflow-hidden border-b border-border px-8 pt-12 pb-6 text-left">
      <SheetDescription className="sr-only">{t('drawer.desc')}</SheetDescription>

      <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:text-left">
        <div className="group relative shrink-0">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-primary text-4xl font-bold text-primary-foreground shadow-2xl ring-8 ring-card">
            {fullName.substring(0, 1)}
          </div>
          <div className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-2xl border-4 border-card bg-card shadow-xl">
            <FingerprintIcon className="h-4 w-4 text-primary" />
          </div>
        </div>

        <div className="flex-1 space-y-4 pt-1">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              <SheetTitle className="text-3xl leading-tight font-bold tracking-tight text-foreground">
                {fullName}
              </SheetTitle>
              <Badge
                variant="outline"
                className="h-6 rounded-lg border-primary/25 bg-soft px-2.5 py-0.5 text-xs font-medium text-primary"
              >
                {patientCode}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-muted-foreground opacity-80 md:justify-start">
              <span className="flex items-center gap-1.5">
                <UserIcon className="h-3.5 w-3.5" />
                {genderLabel}
              </span>
              <span className="h-1 w-1 rounded-full bg-fill-strong" />
              <span className="flex items-center gap-1.5">
                <CalendarDotsIcon className="h-3.5 w-3.5" />
                {profile?.dateOfBirth ? formats.date(profile.dateOfBirth) : '--'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="group/info flex items-center gap-3 rounded-2xl border border-border bg-surface/80 p-2.5 transition-colors hover:border-primary/25">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card shadow-sm transition-transform group-hover/info:scale-110">
                <PhoneIcon className="h-4 w-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="mb-1 text-xs leading-none font-medium text-muted-foreground opacity-60">
                  {t('drawer.contact')}
                </p>
                <p className="text-xs font-bold text-foreground">{profile?.phone || '--'}</p>
              </div>
            </div>
            <div className="group/info flex items-center gap-3 rounded-2xl border border-border bg-surface/80 p-2.5 transition-colors hover:border-primary/25">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card shadow-sm transition-transform group-hover/info:scale-110">
                <DropIcon className="h-4 w-4 text-destructive" />
              </div>
              <div className="text-left">
                <p className="mb-1 text-xs leading-none font-medium text-muted-foreground opacity-60">
                  {tEmr('history.timeline.bloodType')}
                </p>
                <p className="text-xs font-bold text-foreground">{profile?.bloodType || '—'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {profile?.allergies && (
        <div className="mt-6 px-8">
          <div className="animate-pulse-highlight flex items-center gap-3 rounded-2xl border border-destructive/25 bg-destructive-soft p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-card shadow-sm">
              <WarningCircleIcon className="h-4 w-4 text-destructive" />
            </div>
            <div>
              <span className="mb-1 block text-xs leading-none font-medium text-destructive">
                {tEmr('history.timeline.allergyPrefix')}
              </span>
              <span className="text-xs font-bold text-destructive">{profile.allergies}</span>
            </div>
          </div>
        </div>
      )}
    </SheetHeader>
  );
}
