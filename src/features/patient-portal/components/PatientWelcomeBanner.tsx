'use client';

import { useAuthStore } from '@/lib/store/authStore';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CalendarPlusIcon, HandWavingIcon } from '@phosphor-icons/react';

export function PatientWelcomeBanner() {
  const t = useTranslations('patientOverview');
  const { user } = useAuthStore();

  const hour = new Date().getHours();
  let greetingKey: 'greetingDefault' | 'greetingMorning' | 'greetingAfternoon' | 'greetingEvening' = 'greetingDefault';
  if (hour >= 5 && hour < 12) greetingKey = 'greetingMorning';
  else if (hour >= 12 && hour < 18) greetingKey = 'greetingAfternoon';
  else if (hour >= 18 || hour < 5) greetingKey = 'greetingEvening';

  return (
    <section className="bg-soft rounded-2xl p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-primary/25">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
          {user?.fullName ? t(greetingKey, { name: user.fullName }) : t('welcomeDefault')}
          <HandWavingIcon weight="fill" className="text-3xl sm:text-4xl text-warn" />
        </h1>
        <p className="text-muted-ink text-base sm:text-lg">
          {t('welcomeSubtitle')}
        </p>
      </div>
      <Link 
        href="/patient/book" 
        className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98] w-full md:w-auto"
      >
        <CalendarPlusIcon weight="fill" className="text-xl" />
        {t('bookNew')}
      </Link>
    </section>
  );
}
