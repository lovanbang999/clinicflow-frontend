'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { User } from '@/types';
import { UserIcon, CheckCircleIcon, PhoneCallIcon, CalendarBlankIcon } from '@phosphor-icons/react';
import { useWalkinBooking } from '@/features/walkin-booking/components/WalkinBookingContext';
import { calcAge } from '@/lib/utils/patient.utils';

interface PatientCardProps {
  patient: User;
}

export function PatientCard({ patient }: PatientCardProps) {
  const t = useTranslations('receptionistWalkinBooking.patient');
  const tPatient = useTranslations('domain.patient');
  const { selectPatient } = useWalkinBooking();
  const age = calcAge(patient.dateOfBirth);

  return (
    <div className="bg-card border border-border rounded-xl p-3.5 flex items-center gap-4 shadow-sm transition-shadow hover:shadow-md group">
      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-transparent group-hover:ring-primary/25 transition-all">
        {patient.avatar ? (
          <Image src={patient.avatar} alt={patient.fullName} width={48} height={48} className="object-cover" />
        ) : (
          <UserIcon size={24} className="text-muted-foreground" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-primary bg-soft px-2 py-0.5 rounded-md">
            {tPatient('code', { code: patient.patientProfile?.patientCode || patient.id.slice(0, 6).toUpperCase() })}
          </span>
          <h4 className="font-bold text-foreground truncate">{patient.fullName}</h4>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5 font-medium">
            <PhoneCallIcon size={14} className="text-muted-foreground" /> {patient.phone}
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <CalendarBlankIcon size={14} className="text-muted-foreground" /> {age === null ? t('ageUnknown') : t('age', { age })}
          </div>
        </div>
      </div>
      <button
        onClick={() => selectPatient(patient)}
        className="h-9 px-4 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 transition-all shadow-sm active:scale-[0.97] flex items-center gap-1.5 cursor-pointer"
      >
        <CheckCircleIcon size={16} /> {t('selectBtn')}
      </button>
    </div>
  );
}
