'use client';

import { useTranslations } from 'next-intl';
import { UserPlusIcon } from '@phosphor-icons/react';
import { useWalkinBooking } from '@/features/walkin-booking/components/WalkinBookingContext';

export function PatientNotFound() {
  const t = useTranslations('receptionistWalkinBooking.patient');
  const { searchQuery, setShowCreateForm } = useWalkinBooking();

  return (
    <div className="bg-soft border border-primary/25 rounded-2xl p-6 flex flex-col items-center justify-center gap-5 text-center mt-2 shadow-sm animate-in fade-in zoom-in duration-300">
      <div className="flex flex-col items-center gap-1.5">
        <div className="w-14 h-14 rounded-full bg-card flex items-center justify-center text-primary shadow-md mb-2 border-4 border-primary/25">
          <UserPlusIcon size={28} />
        </div>
        <h4 className="text-[16px] font-bold text-foreground">{t('notFoundTitle')}</h4>
        <p className="text-sm text-muted-foreground leading-relaxed font-medium">
          {t('notFoundDescPrefix')} <b className="text-primary font-bold ring-2 ring-primary/25 px-1.5 rounded">{searchQuery}</b>
        </p>
      </div>
      <button
        onClick={() => setShowCreateForm(true)}
        className="w-full sm:w-auto px-8 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-lg active:scale-[0.98] cursor-pointer"
      >
        {t('registerNew')}
      </button>
    </div>
  );
}
