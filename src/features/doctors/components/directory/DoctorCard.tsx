'use client';

import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useTranslations } from 'next-intl';
import { Doctor } from '@/types/doctor';
import { resolveAvatarUrl } from '@/lib/utils/avatar-url';
import { useFormat } from '@/hooks/useFormat';
import { BriefcaseIcon, CheckIcon, StarIcon, WalletIcon } from '@phosphor-icons/react';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

interface DoctorCardProps {
  doctor: Doctor;
  dateQuery?: string;
}

const AVATAR_COLORS = [
  'bg-primary',
  'bg-done',
  'bg-warn',
  'bg-lab',
  'bg-destructive',
  'bg-primary',
];

export function DoctorCard({ doctor, dateQuery }: DoctorCardProps) {
  const specialtyName = useSpecialtyName();
  const formats = useFormat();
  const t = useTranslations('doctors.card');
  const doctorName = useDoctorName();

  // Generate consistent color based on doctor ID
  const colorIndex = parseInt(doctor.id.slice(0, 8), 16) % AVATAR_COLORS.length;
  const avatarColor = AVATAR_COLORS[colorIndex];
  const avatarSrc = resolveAvatarUrl(doctor.avatar);

  // Get initials from name
  const initials = doctor.fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="bg-card rounded-3xl p-6 sm:p-8 flex flex-col relative border border-border h-full shadow-float transition-all duration-400 ease-[cubic-bezier(0.4,0,0.2,1)] will-change-transform group">
      <div className="flex flex-col items-center mb-6">
        <div className="w-28 h-28 rounded-full p-1 bg-card ring-1 ring-border shadow-lg mb-4 overflow-hidden relative">
          {avatarSrc ? (
            <Image
              src={avatarSrc}
              alt={doctor.fullName}
              width={112}
              height={112}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <div className={`w-full h-full rounded-full ${avatarColor} flex items-center justify-center text-3xl font-bold text-primary-foreground`}>
              {initials}
            </div>
          )}
        </div>

        <h3 className="text-xl font-bold text-foreground mb-2 text-center line-clamp-1">
          {doctorName(doctor.fullName)}
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <p className="text-primary text-sm font-semibold bg-soft px-3 py-1.5 rounded-lg text-center">
            {specialtyName(doctor.specialties[0])}
          </p>
          {doctor.consultationFee !== undefined && doctor.consultationFee !== null && (
            <div className="flex items-center gap-1 bg-done-soft px-3 py-1.5 rounded-lg border border-done/25">
              <WalletIcon size={16} aria-hidden className="text-done" />
              <span className="text-done font-bold text-sm">
                {formats.money(doctor.consultationFee)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 mb-6 pb-6 border-b border-border w-full">
        <div className="text-center px-4 border-r border-border">
          <div className="flex items-center justify-center gap-1 text-foreground font-bold">
            <StarIcon size={16} weight="fill" aria-hidden className="text-warn" />
            {Number(doctor.rating || 0).toFixed(1)}
          </div>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">{t('reviews', { count: doctor.reviewCount })}</p>
        </div>
        <div className="text-center px-4">
          <div className="flex items-center justify-center gap-1 text-foreground font-bold">
            <BriefcaseIcon size={16} aria-hidden className="text-primary" />
            {doctor.yearsOfExperience}
          </div>
          <p className="text-xs text-muted-foreground font-medium mt-0.5">{t('years')}</p>
        </div>
      </div>

      <div className="space-y-3 mb-8 px-2">
        {/* We map maximum 2 qualifications/services or fallback to specialties to show checkmarks */}
        {(doctor.qualifications.length > 0 ? doctor.qualifications : doctor.specialties.map(specialtyName)).slice(0, 2).map((item, index) => (
          <div key={index} className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-done-soft flex items-center justify-center flex-shrink-0 mt-0.5">
              <CheckIcon size={12} weight="bold" aria-hidden className="text-done" />
            </div>
            <span className="text-sm text-muted-ink font-medium leading-snug">{item}</span>
          </div>
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-3">
        <Link href={`/doctors/${doctor.id}`} className="block">
          <button className="w-full h-full px-4 py-3 rounded-xl border border-border text-muted-ink font-semibold text-sm hover:bg-surface transition-colors cursor-pointer whitespace-nowrap">
            {t('viewProfile')}
          </button>
        </Link>
        <Link href={`/patient/book?doctorId=${doctor.id}${dateQuery ? `&date=${dateQuery}` : ''}`} className="block">
          <button className="w-full px-4 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-semibold text-sm transition-all shadow-lg active:scale-95 cursor-pointer whitespace-nowrap">
            {t('bookNow')}
          </button>
        </Link>
      </div>
    </div>
  );
}
