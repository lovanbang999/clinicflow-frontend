'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useTranslations } from 'next-intl';
import { useWalkinBooking } from '../WalkinBookingContext';
import {
  CalendarCheckIcon,
  CalendarBlankIcon,
  QueueIcon,
  TestTubeIcon,
  FlaskIcon,
} from '@phosphor-icons/react';
import { useCalendarFormat } from '@/hooks/useFormat';

export function BookingSummaryCard() {
  const formats = useCalendarFormat();
  const t = useTranslations('receptionistWalkinBooking.summary');
  const tTime = useTranslations('receptionistWalkinBooking.time');
  const doctorName = useDoctorName();
  const {
    currentStep,
    setCurrentStep,
    isStepDone,
    bookingMode,
    selectedPatient,
    selectedDoctor,
    selectedServices,
    dutyDoctor,
    selectedDate,
    selectedSlot,
    bookingType,
  } = useWalkinBooking();

  const isWalkIn = bookingType === 'WALK_IN';
  const isModeB = bookingMode === 'DIRECT_SERVICE';

  const totalAmount = selectedServices.reduce((sum, s) => sum + Number(s.price ?? 0), 0);

  const accentColor = 'var(--primary)';
  const accentBorderHex = 'var(--primary)';
  const accentText = 'text-primary';
  const accentBgClass = 'bg-soft';

  return (
    <div className="w-full lg:w-[360px] shrink-0">
      <div className="bg-card rounded-2xl shadow-float border border-border p-6 sticky top-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <CalendarCheckIcon style={{ color: accentColor }} size={22} weight="fill" />
            <h2 className="text-[17px] font-bold text-foreground">{t('title')}</h2>
          </div>
          {isWalkIn ? (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface text-done text-xs font-bold border border-done/25">
              <QueueIcon size={12} weight="fill" />
              {tTime('walkInLabel')}
            </span>
          ) : (
            <span className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${accentBgClass} ${accentText} text-xs font-bold border`} style={{ borderColor: accentBorderHex + '99' }}>
              <CalendarBlankIcon size={12} weight="fill" />
              {tTime('preBookingLabel')}
            </span>
          )}
        </div>

        {/* Mode B badge */}
        {isModeB && (
          <div className="mb-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-soft border border-primary/25">
            <FlaskIcon size={13} className="text-primary" weight="fill" />
            <span className="text-xs font-bold text-primary">{t('modeBBadge')}</span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${(isStepDone(1) ? 34 : 0) + (isStepDone(2) ? 33 : 0) + (isStepDone(3) ? 33 : 0)}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
            <span className="text-xs font-medium shrink-0" style={{ color: accentColor }}>
              {t('stepProgress', { current: Math.min(currentStep, 3), total: 3 })}
            </span>
          </div>
        </div>

        <div className="space-y-4 mb-8">
          {/* Patient */}
          <div className="flex flex-col gap-1 pb-4 border-b border-border">
            <div className="flex justify-between items-center text-xs font-medium text-muted-foreground">
              <span>{t('patientLabel')}</span>
              {selectedPatient && (
                <button onClick={() => setCurrentStep(1)} style={{ color: accentColor }} className="hover:underline capitalize font-semibold shadow-none">
                  {t('editBtn')}
                </button>
              )}
            </div>
            <div className="text-sm font-bold text-foreground">
              {selectedPatient ? selectedPatient.fullName : <span className="text-muted-foreground italic font-normal">{t('notSelected')}</span>}
            </div>
          </div>

          {/* Mode A: Doctor */}
          {!isModeB && (
            <div className="flex flex-col gap-1 pb-4 border-b border-border">
              <div className="flex justify-between items-center text-xs font-medium text-muted-foreground">
                <span>{t('doctorLabel')}</span>
                {selectedDoctor && (
                  <button onClick={() => setCurrentStep(2)} className="text-primary hover:underline capitalize font-semibold shadow-none">
                    {t('changeBtn')}
                  </button>
                )}
              </div>
              <div className="text-sm font-bold text-foreground flex flex-col gap-0.5">
                {selectedDoctor ? (
                  <>
                    <span>{doctorName(selectedDoctor.fullName)}</span>
                    <span className="text-xs text-primary font-bold">
                      {t('consultationFee')}: {selectedDoctor.consultationFee && Number(selectedDoctor.consultationFee) > 0
                        ? formats.money(selectedDoctor.consultationFee)
                        : t('free')}
                    </span>
                  </>
                ) : <span className="text-muted-foreground italic font-normal">{t('notSelected')}</span>}
              </div>
            </div>
          )}

          {/* Mode B: Services */}
          {isModeB && (
            <>
              <div className="flex flex-col gap-1.5 pb-4 border-b border-border">
                <div className="flex justify-between items-center text-xs font-medium text-muted-foreground">
                  <span>{t('modeBServicesLabel')}</span>
                  {selectedServices.length > 0 && (
                    <button onClick={() => setCurrentStep(2)} className="text-primary hover:underline capitalize font-semibold shadow-none">
                      {t('changeBtn')}
                    </button>
                  )}
                </div>
                {selectedServices.length === 0 ? (
                  <span className="text-muted-foreground italic font-normal text-sm">{t('notSelected')}</span>
                ) : (
                  <div className="space-y-1">
                    {selectedServices.map(svc => (
                      <div key={svc.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <TestTubeIcon size={11} className="text-primary shrink-0" />
                          <span className="text-xs font-medium text-foreground">{svc.name}</span>
                        </div>
                        <span className="text-xs font-bold text-muted-ink shrink-0">
                          {svc.price && Number(svc.price) > 0 ? formats.money(svc.price) : t('free')}
                        </span>
                      </div>
                    ))}
                    {totalAmount > 0 && (
                      <div className="flex items-center justify-between pt-1.5 mt-1.5 border-t border-border">
                        <span className="text-xs font-bold text-muted-ink">{t('modeBTotalLabel')}</span>
                        <span className="text-sm font-bold text-primary">
                          {formats.money(totalAmount)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Duty Doctor */}
              <div className="flex flex-col gap-1 pb-4 border-b border-border">
                <div className="text-xs font-medium text-muted-foreground">
                  {t('modeBDutyDoctorLabel')}
                </div>
                <div className="text-sm font-bold text-foreground flex flex-col gap-0.5">
                  {dutyDoctor ? (
                    <>
                      <span>{doctorName(dutyDoctor.fullName)}</span>
                      <span className="text-xs text-primary font-bold">{t('modeBDutyDoctorNote')}</span>
                    </>
                  ) : <span className="text-muted-foreground italic font-normal">{t('notSelected')}</span>}
                </div>
              </div>
            </>
          )}

          {/* Schedule */}
          <div className="flex flex-col gap-1 pb-2">
            <div className="flex justify-between items-center text-xs font-medium text-muted-foreground">
              <span>{isWalkIn ? t('walkInTypeLabel') : t('scheduledForLabel')}</span>
              {isWalkIn ? (
                <QueueIcon size={16} className="text-done" />
              ) : (
                <CalendarBlankIcon size={16} style={{ color: accentColor }} />
              )}
            </div>
            <div className={`text-sm font-bold ${isWalkIn ? 'text-done' : accentText}`}>
              {isWalkIn ? (
                t('walkInQueueTime')
              ) : selectedSlot ? (
                t('scheduledAt', { date: formats.date(selectedDate), time: selectedSlot })
              ) : (
                <span className="text-muted-foreground italic font-normal">{t('notSelected')}</span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Note */}
        <div
          className="mt-4 px-4 py-3.5 rounded-xl border"
          style={{ backgroundColor: isModeB ? 'var(--soft)' : 'var(--warn-soft)', borderColor: isModeB ? '#1570EF30' : 'color-mix(in srgb, var(--warn) 50%, var(--card))' }}
        >
          <p className="text-xs leading-relaxed font-medium" style={{ color: isModeB ? 'var(--primary)' : 'var(--warn)' }}>
            {isModeB ? t('modeBNote') : t('modelANote')}
          </p>
        </div>
      </div>
    </div>
  );
}
