'use client';

import { useTranslations } from 'next-intl';
// import { StethoscopeIcon, FlaskIcon, CheckCircleIcon } from '@phosphor-icons/react'; // HIDDEN: FlaskIcon used by Direct Service
import { StethoscopeIcon, CheckCircleIcon } from '@phosphor-icons/react';
import { useWalkinBooking } from '../WalkinBookingContext';

export function ModeToggle() {
  const t = useTranslations('receptionistWalkinBooking.modeToggle');
  const { bookingMode, setBookingMode } = useWalkinBooking();

  const isConsultation = bookingMode === 'CONSULTATION';
  // const isDirectService = bookingMode === 'DIRECT_SERVICE'; // HIDDEN: Direct Service flow

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
      {/* Mode A — Consultation */}
      <button
        type="button"
        onClick={() => setBookingMode('CONSULTATION')}
        className={`relative text-left p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
          isConsultation
            ? 'border-primary bg-soft shadow-md '
            : 'border-border bg-card hover:border-input hover:shadow-sm'
        }`}
      >
        {isConsultation && (
          <span className="absolute top-3 right-3">
            <CheckCircleIcon size={18} weight="fill" className="text-primary" />
          </span>
        )}

        <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
          isConsultation ? 'bg-primary' : 'bg-muted'
        }`}>
          <StethoscopeIcon
            size={18}
            weight="fill"
            className={isConsultation ? 'text-primary-foreground' : 'text-muted-foreground'}
          />
        </div>

        <p className={`text-sm font-bold mb-1 ${isConsultation ? 'text-foreground' : 'text-muted-ink'}`}>
          {t('consultationTitle')}
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed mb-2.5">
          {t('consultationDesc')}
        </p>
        <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md ${
          isConsultation
            ? 'bg-soft text-primary'
            : 'bg-muted text-muted-foreground'
        }`}>
          {t('consultationTag')}
        </span>
      </button>

      {/* HIDDEN: Mode B — Direct Service (re-enable when flow is ready) */}
      {/* <button
        type="button"
        onClick={() => setBookingMode('DIRECT_SERVICE')}
        className={`relative text-left p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
          isDirectService
            ? 'border-primary bg-soft shadow-md '
            : 'border-border bg-card hover:border-input hover:shadow-sm'
        }`}
      >
        {isDirectService && (
          <span className="absolute top-3 right-3">
            <CheckCircleIcon size={18} weight="fill" className="text-primary" />
          </span>
        )}

        <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
          isDirectService ? 'bg-primary' : 'bg-muted'
        }`}>
          <FlaskIcon
            size={18}
            weight="fill"
            className={isDirectService ? 'text-primary-foreground' : 'text-muted-foreground'}
          />
        </div>

        <p className={`text-sm font-bold mb-1 ${isDirectService ? 'text-foreground' : 'text-muted-ink'}`}>
          {t('directServiceTitle')}
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed mb-2.5">
          {t('directServiceDesc')}
        </p>
        <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md ${
          isDirectService
            ? 'bg-soft text-primary'
            : 'bg-muted text-muted-foreground'
        }`}>
          {t('directServiceTag')}
        </span>
      </button> */}
    </div>
  );
}
