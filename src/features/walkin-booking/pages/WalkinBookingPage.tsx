'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { WalkinBookingForm } from '@/features/walkin-booking/components/WalkinBookingForm';

export default function WalkinBookingPage() {
  const t = useTranslations('receptionistWalkinBooking');
  const [isCompleted, setIsCompleted] = useState(false);

  return (
    <div className="p-8 h-full overflow-y-auto bg-surface/50">
      {!isCompleted && (
        <div className="flex flex-col gap-1.5 mb-8 animate-in fade-in duration-300">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            {t('pageTitle')}
          </h1>
          <p className="text-xs text-muted-foreground font-medium">
            {t('pageDescription')}
          </p>
        </div>
      )}

      <WalkinBookingForm onCompleteChange={setIsCompleted} />
    </div>
  );
}
