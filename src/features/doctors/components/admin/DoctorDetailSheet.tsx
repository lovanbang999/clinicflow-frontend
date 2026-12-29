'use client';

import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { BriefcaseIcon, CalendarBlankIcon, GraduationCapIcon, InfoIcon, PhoneIcon, ShieldCheckIcon, XIcon } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import { BackendUser } from '@/types';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils/helpers';
import { SPECIALTY_STYLES, STATUS_STYLES, type DoctorStatus } from './types';
import { useFormat } from '@/hooks/useFormat';

interface DoctorDetailSheetProps {
  isOpen: boolean;
  onClose: () => void;
  doctor: BackendUser | null;
}

export function DoctorDetailSheet({ isOpen, onClose, doctor }: DoctorDetailSheetProps) {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('adminDoctors.detailSheet');
  const tTable = useTranslations('adminDoctors.table');
  const tRoles = useTranslations('domain.roles');
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();

  if (!doctor) return null;

  const doctorStatus = (doctor.isActive ? 'Active' : 'Inactive') as DoctorStatus;
  const statusStyles = STATUS_STYLES[doctorStatus] || STATUS_STYLES.Inactive;
  
  // Extract doctor profile info
  const profile = doctor.doctorProfile;
  const specialties = profile?.specialties || [];
  const qualifications = profile?.qualifications || [];
  const experience = profile?.yearsOfExperience || 0;
  const bio = profile?.bio;

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 animate-in fade-in duration-300" />
        <Dialog.Content className="fixed right-0 top-0 h-full w-full max-w-md bg-card shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-500 ease-out border-l border-border">
          
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <Dialog.Title className="text-lg font-bold text-foreground">
              {t('title')}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                aria-label={tIcon('close')} 
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-muted text-muted-foreground transition-colors cursor-pointer"
              >
                <XIcon size={20} />
              </button>
            </Dialog.Close>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="p-6 space-y-8">
              
              {/* Profile Summary */}
              <div className="flex flex-col items-center text-center space-y-4 pb-4 border-b border-border">
                <div className="relative">
                  {doctor.avatar ? (
                    <Image 
                      src={doctor.avatar} 
                      alt={doctor.fullName}
                      width={96}
                      height={96}
                      className="size-24 rounded-full object-cover border-4 border-card shadow-sm"
                    />
                  ) : (
                    <div className="size-24 rounded-full flex items-center justify-center text-3xl font-bold bg-soft text-primary border-4 border-card shadow-sm">
                      {getInitials(doctor.fullName)}
                    </div>
                  )}
                  <span className={cn(
                    "absolute bottom-1 right-1 size-5 rounded-full border-2 border-card",
                    statusStyles.dot
                  )} />
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-foreground">{doctorName(doctor.fullName)}</h3>
                  <p className="text-sm text-muted-foreground">{doctor.email}</p>
                </div>

                <span className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border',
                  statusStyles.wrapper
                )}>
                  <span className={cn('size-1.5 rounded-full', statusStyles.dot)} />
                  {tTable(`statuses.${doctorStatus}`)}
                </span>
              </div>

              {/* Professional Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-foreground">
                  <BriefcaseIcon size={18} className="text-primary" />
                  <h4 className="font-bold">{t('sections.professional')}</h4>
                </div>
                
                <div className="grid grid-cols-1 gap-4 bg-surface rounded-2xl p-4 border border-border">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{t('fields.specialties')}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {specialties.length > 0 ? specialties.map((s, idx) => (
                        <span 
                          key={idx} 
                          className={cn(
                            "px-2.5 py-1 rounded-lg text-xs font-medium border",
                            SPECIALTY_STYLES[s] || 'bg-muted text-muted-ink border-border'
                          )}
                        >
                          {specialtyName(s)}
                        </span>
                      )) : (
                        <span className="text-sm text-muted-foreground italic">--</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{t('fields.experience')}</p>
                    <p className="text-sm font-bold text-foreground">
                      {t('fields.years', { count: experience })}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{t('fields.qualifications')}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {qualifications.length > 0 ? qualifications.map((q, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 bg-card px-2 py-1 rounded-md border border-border text-xs text-muted-ink">
                          <GraduationCapIcon size={12} className="text-muted-foreground" />
                          {q}
                        </div>
                      )) : (
                        <span className="text-sm text-muted-foreground italic">--</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{t('fields.clinicRoom')}</p>
                    <p className="text-sm font-bold text-foreground">
                      {profile?.room?.name || '--'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Biography */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-foreground">
                  <InfoIcon size={18} className="text-primary" />
                  <h4 className="font-bold">{t('sections.about')}</h4>
                </div>
                <div className="bg-card rounded-2xl p-4 border border-border text-sm text-muted-ink leading-relaxed">
                  {bio ? (
                    <p className="whitespace-pre-line">{bio}</p>
                  ) : (
                    <p className="text-muted-foreground italic">{t('fields.noBio')}</p>
                  )}
                </div>
              </div>

              {/* System Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-foreground">
                  <ShieldCheckIcon size={18} className="text-primary" />
                  <h4 className="font-bold">{t('sections.system')}</h4>
                </div>
                
                <div className="divide-y divide-border text-sm">
                  <div className="flex justify-between py-3">
                    <span className="text-muted-foreground flex items-center gap-2">
                       <PhoneIcon size={14} /> {t('fields.phone')}
                    </span>
                    <span className="font-bold text-foreground">{doctor.phone || '--'}</span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <ShieldCheckIcon size={14} /> {t('fields.role')}
                    </span>
                    <span className="font-medium text-foreground text-xs bg-muted px-2 py-0.5 rounded italic">
                      {tRoles('DOCTOR')}
                    </span>
                  </div>
                  <div className="flex justify-between py-3">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <CalendarBlankIcon size={14} /> {t('fields.joinDate')}
                    </span>
                    <span className="font-medium text-foreground">
                      {doctor.createdAt ? formats.date(doctor.createdAt) : '--'}
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
