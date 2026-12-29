'use client';

import { useEffect, useSyncExternalStore, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  XIcon,
  CameraIcon,
  CakeIcon,
  UserIcon,
  DropIcon,
  PhoneIcon,
  CalendarPlusIcon,
  PencilSimpleIcon,
  PlusIcon,
  ArrowsVerticalIcon,
  CalculatorIcon,
  ActivityIcon,
  HeartIcon,
  CalendarCheckIcon,
  HandbagIcon,
} from '@phosphor-icons/react';
import { getInitials } from '@/lib/utils/helpers';
import { User } from '@/types';
import { usePermissions } from '@/lib/auth/usePermissions';
import { cn } from '@/lib/utils';
import { QuestionIcon } from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';
import type { Gender } from '@/types/user';

type PatientDetailDrawerProps = {
  open: boolean;
  onClose: () => void;
  patient: User | null;
  onEdit?: (patient: User) => void;
  onBook?: (patient: User) => void;
};

export function PatientDetailDrawer({
  open,
  onClose,
  patient,
  onEdit,
  onBook,
}: PatientDetailDrawerProps) {
  const tTerm = useTranslations('ui.terms');
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const isClient = useSyncExternalStore(
    () => () => { },
    () => true,
    () => false,
  );

  const t = useTranslations('receptionistPatients.quickView');
  const tGender = useTranslations('domain.gender');
  // The front desk gets no health information, so there is nothing to show
  const canSeeHealth = usePermissions()('emr.read');

  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: t('tabs.overview') },
    ...(canSeeHealth ? [
      { id: 'medical_records', label: t('tabs.medical_records') },
      { id: 'prescriptions', label: t('tabs.prescriptions') },
      { id: 'lab_results', label: t('tabs.lab_results') },
    ] : []),
    { id: 'appointments', label: t('tabs.appointments') },
  ];

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!isClient || !open || !patient) return null;

  const profile = patient.patientProfile;

  return createPortal(
    <div className="z-[100] relative">
      {/* Quick View Drawer Overlay */}
      <div
        className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Quick View Drawer */}
      <aside className="fixed top-0 right-0 h-full w-full max-w-2xl bg-card z-50 shadow-2xl flex flex-col transform transition-transform border-l border-border animate-in slide-in-from-right duration-300">

        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-card sticky top-0 z-10">
          <h3 className="font-bold text-foreground">{t('title')}</h3>
          <button
            aria-label={tIcon('close')}
            onClick={onClose}
            className="size-8 flex items-center justify-center rounded-full hover:bg-muted text-muted-foreground transition-colors cursor-pointer"
          >
            <XIcon size={20} />
          </button>
        </div>

        {/* Drawer Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">

          {/* Patient Header Info */}
          <section className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative">
              {patient.avatar ? (
                <Image
                  src={patient.avatar}
                  alt={patient.fullName}
                  width={96}
                  height={96}
                  className="size-24 rounded-xl object-cover shadow-md border-2 border-card"
                />
              ) : (
                <div className="size-24 rounded-xl bg-soft text-primary flex items-center justify-center text-3xl font-bold font-display shadow-md border-2 border-card">
                  {getInitials(patient.fullName)}
                </div>
              )}
              <button aria-label={tIcon('changePhoto')} className="absolute -bottom-2 -right-2 bg-card size-7 rounded-full shadow-md flex items-center justify-center text-primary border border-border cursor-pointer">
                <CameraIcon size={14} weight="fill" />
              </button>
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                <h2 className="text-xl font-bold text-foreground">{patient.fullName}</h2>
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-xs font-medium",
                  patient.isActive
                    ? 'bg-done-soft text-done '
                    : 'bg-muted text-muted-ink '
                )}>
                  {patient.isActive ? t('statusActive') : t('statusInactive')}
                </span>
                {profile?.isGuest && (
                  <span className="px-2 py-0.5 bg-warn-soft text-warn text-xs font-medium rounded">
                    {t('guestLabel')}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1">
                  <CakeIcon size={14} />
                  {patient.dateOfBirth ? formats.date(patient.dateOfBirth) : '—'}
                </span>
                <span className="flex items-center gap-1">
                  <UserIcon size={14} />
                  {patient.gender ? tGender(patient.gender as Gender) : '—'}
                </span>
                {canSeeHealth && (
                <span className="flex items-center gap-1">
                  <DropIcon size={14} weight="fill" />
                  {profile?.bloodType || '—'}
                </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <PhoneIcon size={14} className="text-primary" weight="fill" />
                  <span className="text-muted-ink">{patient.phone || "—"}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-auto">
              <button
                onClick={() => onBook?.(patient)}
                className="px-4 py-2 bg-primary text-primary-foreground text-xs font-semibold rounded-lg shadow-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CalendarPlusIcon size={16} /> {t('bookAppt')}
              </button>
              <button
                onClick={() => onEdit?.(patient)}
                className="px-4 py-2 bg-muted text-muted-ink text-xs font-semibold rounded-lg border border-border flex items-center justify-center gap-2 hover:bg-fill-strong transition-all cursor-pointer"
              >
                <PencilSimpleIcon size={16} /> {t('edit')}
              </button>
            </div>
          </section>

          {/* Tabs */}
          <div className="space-y-6">
            <div className="border-b border-border overflow-x-auto no-scrollbar">
              <div className="flex gap-6 min-w-max">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${activeTab === tab.id
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-muted-ink'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content Rendering */}
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {canSeeHealth && (
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border font-display">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.weight')}</span>
                    <div className="flex items-center gap-1">
                      <HandbagIcon size={18} className="text-primary shrink-0" weight="fill" />
                      <span className="font-bold text-foreground whitespace-nowrap">{profile?.weightKg || '--'} kg</span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.height')}</span>
                    <div className="flex items-center gap-1">
                      <ArrowsVerticalIcon size={18} className="text-primary shrink-0" />
                      <span className="font-bold text-foreground whitespace-nowrap">{profile?.heightCm || '--'} cm</span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.bmi')}</span>
                    <div className="flex items-center gap-1">
                      <CalculatorIcon size={18} className="text-primary shrink-0" weight="fill" />
                      <span className="font-bold text-foreground whitespace-nowrap">
                        {profile?.weightKg && profile?.heightCm
                          ? (profile.weightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1)
                          : '--'}
                      </span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.bp')}</span>
                    <div className="flex items-center gap-1">
                      <ActivityIcon size={18} className="text-destructive shrink-0" />
                      <span className="font-bold text-foreground whitespace-nowrap">--/--</span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.heart')}</span>
                    <div className="flex items-center gap-1">
                      <HeartIcon size={18} className="text-destructive shrink-0" weight="fill" />
                      <span className="font-bold text-foreground whitespace-nowrap">-- bpm</span>
                    </div>
                  </div>
                </div>
                )}

                {/* Main Content Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-display">

                  {canSeeHealth && (
                  <div className="space-y-8">
                    {/* Active Conditions */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="size-1.5 rounded-full bg-primary"></div>
                        <h4 className="text-xs font-medium text-foreground">{t('conditions.title')}</h4>
                      </div>
                      <div className="space-y-3">
                        {profile?.chronicConditions ? (
                          profile.chronicConditions.split(',').map((condition, idx) => (
                            <div key={idx} className="border border-border rounded-xl p-3 flex justify-between items-center shadow-sm">
                              <span className="text-sm font-medium text-muted-ink">{condition.trim()}</span>
                              <span className="px-2 py-0.5 bg-done-soft text-done font-medium text-xs rounded-full">{tTerm('active')}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-muted-foreground p-2 italic">{t('comingSoon.desc')}</p>
                        )}
                      </div>
                    </div>

                    {/* Allergies & Risks */}
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="size-1.5 rounded-full bg-destructive"></div>
                        <h4 className="text-xs font-medium text-foreground">{t('allergies.title')}</h4>
                      </div>
                      <div className="bg-destructive-soft border border-destructive/25 rounded-2xl p-4 flex flex-wrap gap-2">
                        {profile?.allergies ? (
                          profile.allergies.split(',').map((allergy, idx) => (
                            <span key={idx} className="bg-card border border-destructive/25 text-destructive px-3 py-1 rounded-lg text-xs font-semibold shadow-sm">
                              {allergy.trim()}
                            </span>
                          ))
                        ) : (
                          <p className="flex items-center gap-2 text-xs font-medium text-warn">
                            <QuestionIcon size={18} weight="fill" />
                            {t('allergies.empty')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  )}

                  {/* Right Column */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="size-1.5 rounded-full bg-warn"></div>
                      <h4 className="text-xs font-medium text-foreground">{t('activity.title')}</h4>
                    </div>

                    <div className="relative border-l border-border ml-3 pl-6 space-y-6 pt-2 pb-2 mt-2">
                      <div className="relative">
                        <div className="absolute -left-6 -translate-x-1/2 top-0 bg-soft text-primary rounded-full p-1.5 border-[3px] border-card flex justify-center items-center">
                          <CalendarCheckIcon size={14} weight="fill" />
                        </div>
                        <div className="flex flex-col -mt-1">
                          <span className="text-sm font-bold text-foreground leading-tight">{t('activity.lastVisitTitle')}</span>
                          <span className="text-xs text-muted-foreground mt-1">{t('activity.lastVisitDesc')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'medical_records' && (
              <div className="space-y-4 font-display">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-foreground">{t('medicalRecords.title')}</h4>
                  <button className="text-primary text-xs font-bold flex items-center gap-1 hover:text-primary transition-colors cursor-pointer">
                    <PlusIcon size={14} /> {t('medicalRecords.add')}
                  </button>
                </div>

                <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface/50">
                      <tr className="text-muted-foreground font-medium text-xs">
                        <th className="px-4 py-3">{t('medicalRecords.columns.date')}</th>
                        <th className="px-4 py-3">{t('medicalRecords.columns.diagnosis')}</th>
                        <th className="px-4 py-3 text-right">{t('medicalRecords.columns.action')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground italic">
                          {t('comingSoon.desc')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab !== 'medical_records' && activeTab !== 'overview' && (
              <div className="flex flex-col items-center justify-center p-12 text-center bg-surface rounded-2xl border border-dashed border-border animate-in fade-in font-display">
                <span className="text-muted-foreground mb-2 font-medium">{t('comingSoon.title')}</span>
                <p className="text-xs text-muted-foreground">{t('comingSoon.desc')}</p>
              </div>
            )}
          </div>

        </div>
      </aside>
    </div>,
    document.body
  );
}
