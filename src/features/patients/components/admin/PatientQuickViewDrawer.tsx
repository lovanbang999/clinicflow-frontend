'use client';

import { useEffect, useSyncExternalStore, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { medicalRecordsApi, PatientHistoryResponse } from '@/features/medical-records/api/medical-records';
import {
  XIcon,
  CameraIcon,
  CakeIcon,
  UserIcon,
  DropIcon,
  PhoneIcon,
  ShieldCheckIcon,
  PlusIcon,
  EyeIcon,
  ArrowsVerticalIcon,
  CalculatorIcon,
  ActivityIcon,
  HeartIcon,
  CalendarCheckIcon,
  CircleNotchIcon,
} from '@phosphor-icons/react';
import { getInitials } from '@/lib/utils/helpers';
import type { PatientRow } from '@/features/patients/components/admin/PatientTable';
import { BRAND_NAME } from '@/lib/seo/site';
import { QuestionIcon } from '@phosphor-icons/react';
import { useFormat } from '@/hooks/useFormat';
import type { Gender } from '@/types/user';
import { useDoctorName } from '@/hooks/useDoctorName';

type PatientQuickViewDrawerProps = {
  open: boolean;
  onClose: () => void;
  patient: PatientRow | null;
};

export function PatientQuickViewDrawer({
  open,
  onClose,
  patient,
}: PatientQuickViewDrawerProps) {
  const doctorName = useDoctorName();
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const t = useTranslations('adminPatients.quickView');
  const tGender = useTranslations('domain.gender');

  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: t('tabs.overview') },
    { id: 'medical_records', label: t('tabs.medical_records') },
    { id: 'prescriptions', label: t('tabs.prescriptions') },
    { id: 'lab_results', label: t('tabs.lab_results') },
    { id: 'appointments', label: t('tabs.appointments') },
  ];

  const [history, setHistory] = useState<PatientHistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchHistory() {
      if (!open || !patient?.id) {
        setHistory(null);
        return;
      }

      setLoading(true);
      try {
        const data = await medicalRecordsApi.getPatientHistory(patient.id);
        if (!ignore) {
          setHistory(data);
        }
      } catch (error) {
        void error;
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => {
      ignore = true;
    };
  }, [open, patient?.id]);

  const profile = history?.patientProfile;
  const visits = history?.visits || [];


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
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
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
              <button aria-label={tIcon('changePhoto')} className="absolute -bottom-2 -right-2 bg-card size-7 rounded-full shadow-md flex items-center justify-center text-primary border border-border">
                <CameraIcon size={14} weight="fill" />
              </button>
            </div>

            <div className="text-center sm:text-left flex-1">
              <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
                <h2 className="text-xl font-bold text-foreground">{patient.fullName}</h2>
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  patient.status === 'active' || patient.isActive 
                    ? 'bg-done-soft text-done '
                    : patient.status === 'pending'
                    ? 'bg-warn-soft text-warn '
                    : 'bg-muted text-muted-ink '
                }`}>
                  {t(`status.${patient.status || (patient.isActive ? 'active' : 'inactive')}`).toUpperCase()}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1"><CakeIcon size={14} /> {patient.dateOfBirth || "—"}</span>
                <span className="flex items-center gap-1"><UserIcon size={14} /> {patient.gender ? tGender(patient.gender as Gender) : '—'}</span>
                <span className="flex items-center gap-1"><DropIcon size={14} weight="fill" /> {patient.bloodType || "—"}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <PhoneIcon size={14} className="text-primary" weight="fill" />
                  <span className="text-muted-ink">{patient.phone || "—"}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <ShieldCheckIcon size={14} className="text-primary" weight="fill" />
                  <span className="text-muted-ink font-medium">{BRAND_NAME} #{profile?.patientCode || patient.id.substring(0, 6)}</span>
                </div>
              </div>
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
                    className={`pb-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                      activeTab === tab.id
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
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <CircleNotchIcon size={32} className="text-primary animate-spin" />
              </div>
            ) : (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-8 animate-in fade-in duration-300">
                {/* Vitals Row */}
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.weight')}</span>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-foreground whitespace-nowrap">{profile?.weightKg ? `${profile.weightKg} kg` : '—'}</span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.height')}</span>
                    <div className="flex items-center gap-1">
                      <ArrowsVerticalIcon size={18} className="text-primary shrink-0" />
                      <span className="font-bold text-foreground whitespace-nowrap">{profile?.heightCm ? `${profile.heightCm} cm` : '—'}</span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.bmi')}</span>
                    <div className="flex items-center gap-1">
                      <CalculatorIcon size={18} className="text-primary shrink-0" weight="fill" />
                      <span className="font-bold text-foreground whitespace-nowrap">
                        {profile?.weightKg && profile?.heightCm 
                          ? (profile.weightKg / Math.pow(profile.heightCm / 100, 2)).toFixed(1)
                          : '—'}
                      </span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.bp')}</span>
                    <div className="flex items-center gap-1">
                      <ActivityIcon size={18} className="text-destructive shrink-0" />
                      <span className="font-bold text-foreground whitespace-nowrap">—</span>
                    </div>
                  </div>
                  <div className="bg-surface p-4 rounded-xl min-w-max flex-1 border border-border">
                    <span className="text-xs font-medium text-muted-foreground mb-2 block whitespace-nowrap">{t('vitals.heart')}</span>
                    <div className="flex items-center gap-1">
                      <HeartIcon size={18} className="text-destructive shrink-0" weight="fill" />
                      <span className="font-bold text-foreground whitespace-nowrap">—</span>
                    </div>
                  </div>
                </div>

                {/* Main Content Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Left Column */}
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
                              <span className="px-2 py-0.5 bg-soft text-primary font-medium text-xs rounded-full">{t('status.active')}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-sm text-muted-foreground italic">{t('conditions.empty')}</div>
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
                          <span className="flex items-center gap-2 text-xs font-medium text-warn">
                            <QuestionIcon size={18} weight="fill" />
                            {t('allergies.empty')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="size-1.5 rounded-full bg-warn"></div>
                      <h4 className="text-xs font-medium text-foreground">{t('activity.title')}</h4>
                    </div>
                    
                    <div className="relative border-l border-border ml-3 pl-6 space-y-6 pt-2 pb-2 mt-2">
                      {visits.length > 0 ? visits.slice(0, 3).map((visit, idx) => (
                        <div key={idx} className="relative border border-transparent">
                          <div className="absolute -left-6 -translate-x-1/2 top-0 bg-soft text-primary rounded-full p-1.5 border-[3px] border-card flex justify-center items-center">
                            <CalendarCheckIcon size={14} weight="fill" />
                          </div>
                          <div className="flex flex-col -mt-1">
                            <span className="text-sm font-bold text-foreground leading-tight">{visit.booking?.service?.name ?? '—'}</span>
                            <span className="text-xs text-muted-foreground mt-1">{formats.date(visit.booking?.bookingDate ?? visit.createdAt)} &bull; {doctorName(visit.booking?.doctor?.fullName)}</span>
                            
                            {visit.prescription && visit.prescription.items.length > 0 && (
                              <div className="mt-2 text-xs text-muted-foreground">
                                <span className="font-bold text-muted-ink mr-1">{t('prescriptions.label')}</span>
                                {visit.prescription.items.map(i => i.medicineName).join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                      )) : (
                        <div className="text-sm text-muted-foreground italic">{t('activity.empty')}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'medical_records' && (
              <div className="space-y-4">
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
                      {visits.filter(v => v.diagnosisName).length > 0 ? visits.filter(v => v.diagnosisName).map((visit, idx) => (
                        <tr key={idx} className="hover:bg-surface/30">
                          <td className="px-4 py-3 font-medium text-foreground">{formats.date(visit.booking?.bookingDate ?? visit.createdAt)}</td>
                          <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-muted text-muted-ink">{visit.diagnosisName || t('medicalRecords.defaultDiagnosis')}</span></td>
                          <td className="px-4 py-3 text-right">
                            <button aria-label={tIcon('view')} className="text-muted-foreground hover:text-primary transition-colors cursor-pointer">
                              <EyeIcon size={16} />
                            </button>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={3} className="px-4 py-8 text-center text-sm text-muted-foreground italic">{t('medicalRecords.empty')}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {activeTab === 'prescriptions' && (
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-foreground">{t('prescriptions.title')}</h4>
                <div className="space-y-3">
                  {visits.filter(v => v.prescription).length > 0 ? visits.filter(v => v.prescription).map((visit, idx) => (
                    <div key={idx} className="bg-card rounded-xl border border-border p-4 shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-bold text-muted-foreground">{formats.date(visit.booking?.bookingDate ?? visit.createdAt)}</span>
                        <span className="text-xs font-medium text-primary">{doctorName(visit.booking?.doctor?.fullName)}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {visit.prescription?.items.map((item, i) => (
                          <span key={i} className="px-2 py-1 bg-surface rounded text-xs text-muted-ink border border-border">
                            {item.medicineName}
                          </span>
                        ))}
                      </div>
                    </div>
                  )) : (
                    <div className="text-sm text-muted-foreground italic p-8 text-center border border-dashed rounded-xl">{t('prescriptions.empty')}</div>
                  )}
                </div>
              </div>
            )}
            
            {activeTab !== 'medical_records' && activeTab !== 'overview' && activeTab !== 'prescriptions' && (
              <div className="flex flex-col items-center justify-center p-12 text-center bg-surface rounded-2xl border border-dashed border-border animate-in fade-in">
                <span className="text-muted-foreground mb-2 font-medium">{t('comingSoon.title')}</span>
                <p className="text-xs text-muted-foreground">{t('comingSoon.desc')}</p>
              </div>
            )}
              </>
            )}
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
