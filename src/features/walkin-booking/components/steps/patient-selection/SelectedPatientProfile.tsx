'use client';

import { useTranslations } from 'next-intl';
import { UserIcon, CheckCircleIcon, PhoneCallIcon, PencilSimpleIcon } from '@phosphor-icons/react';
import { useWalkinBooking } from '@/features/walkin-booking/components/WalkinBookingContext';

export function SelectedPatientProfile() {
  const t = useTranslations('receptionistWalkinBooking.patient');
  const tPatient = useTranslations('domain.patient');
  const { selectedPatient, setCurrentStep } = useWalkinBooking();

  if (!selectedPatient) return null;

  return (
    <div className="border-2 border-border hover:bg-card hover:border-primary rounded-2xl p-4 flex items-center gap-5 shadow-xl w-full max-w-[600px] animate-in fade-in slide-in-from-top-2 duration-300 relative group overflow-hidden">
      <div className="w-14 h-14 rounded-full bg-soft border-2 border-primary/25 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
        <UserIcon size={30} className="text-primary" />
      </div>
      <div className="flex-1 min-w-0 z-10">
        <div className="flex items-center gap-3 mb-1.5">
          <span className="text-xs font-medium text-primary bg-soft px-2.5 py-1 rounded-lg border border-primary/25 shadow-sm">
            {tPatient('code', { code: selectedPatient.patientProfile?.patientCode || selectedPatient.id.slice(0, 6).toUpperCase() })}
          </span>
          <h4 className="font-bold text-foreground text-[17px] truncate tracking-tight">{selectedPatient.fullName}</h4>
        </div>
        <div className="flex items-center gap-5 text-xs text-muted-ink font-semibold">
          <div className="flex items-center gap-2">
            <PhoneCallIcon size={16} className="text-primary" /> {selectedPatient.phone}
          </div>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0 z-10">
        <CheckCircleIcon weight="fill" className="text-primary w-5 h-5 inline ml-1" />

        <button
          onClick={() => setCurrentStep(1)}
          className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:underline"
        >
          <PencilSimpleIcon size={12} /> {t('changeBtn')}
        </button>
      </div>
    </div>
  );
}
