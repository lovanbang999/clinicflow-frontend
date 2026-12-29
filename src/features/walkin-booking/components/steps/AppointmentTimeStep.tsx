'use client';

import { useTranslations } from 'next-intl';
import { useWalkinBooking } from '../WalkinBookingContext';
import { CalendarBlankIcon, QueueIcon, ClockIcon, SpinnerIcon } from '@phosphor-icons/react';
import { format, addDays, startOfToday } from 'date-fns';
import { useCalendarFormat } from '@/hooks/useFormat';

export function AppointmentTimeStep() {
  const formats = useCalendarFormat();
  const t = useTranslations('receptionistWalkinBooking.time');
  const {
    currentStep,
    setCurrentStep,
    isStepDone,
    getStepNumberClass,
    availableSlots,
    isLoadingSlots,
    selectedSlot,
    selectSlot,
    bookingType,
    setBookingType,
    selectedDate,
    setSelectedDate,
    selectedDoctor,
    isSubmitting,
    handleSubmitBooking,
  } = useWalkinBooking();

  // Build next 14 days for quick date picker
  const today = startOfToday();
  const dateOptions = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  const formatDisplayDate = (date: Date) =>
    formats.dayMonth(date);

  const formatDayLabel = (date: Date) => {
    const day = formats.weekday(date);
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  const isToday = (date: Date) => format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
  const isDateSelected = (date: Date) => format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');

  return (
    <div className={`relative pb-6 ${!isStepDone(2) && currentStep !== 3 ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="flex items-start gap-4">
        <div
          className={`w-8 h-8 rounded-full border-2 text-xs font-bold flex items-center justify-center shrink-0 z-10 transition-colors ${getStepNumberClass(3)} ${currentStep > 3 ? 'cursor-pointer hover:shadow-md' : ''}`}
          onClick={() => { if (currentStep > 3) setCurrentStep(3); }}
        >
          3
        </div>
        <div className="flex-1 pt-1.5">
          <div
            className={`mb-5 ${currentStep > 3 ? 'cursor-pointer hover:opacity-80 inline-block transition-opacity' : ''}`}
            onClick={() => { if (currentStep > 3) setCurrentStep(3); }}
          >
            <h3 className="text-lg font-bold text-foreground mb-1">{t('title')}</h3>
            <p className="text-sm text-muted-foreground mb-0">{t('desc')}</p>
          </div>

          {currentStep === 3 && (
            <div className="space-y-5">
              {/* Booking Type Toggle */}
              <div className="flex gap-3">
                <button
                  onClick={() => setBookingType('WALK_IN')}
                  className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer ${
                    bookingType === 'WALK_IN'
                      ? 'border-primary bg-soft text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-input'
                  }`}
                >
                  <QueueIcon size={20} weight={bookingType === 'WALK_IN' ? 'fill' : 'regular'} />
                  <div className="text-left">
                    <p className="font-bold leading-tight">{t('walkInLabel')}</p>
                    <p className="text-xs font-normal opacity-70 mt-0.5">{t('walkInDesc')}</p>
                  </div>
                  {bookingType === 'WALK_IN' && (
                    <div className="ml-auto w-4 h-4 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <div className="w-2 h-2 rounded-full bg-card" />
                    </div>
                  )}
                </button>

                <button
                  onClick={() => setBookingType('PRE_BOOKING')}
                  className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all cursor-pointer ${
                    bookingType === 'PRE_BOOKING'
                      ? 'border-primary bg-soft text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-input'
                  }`}
                >
                  <CalendarBlankIcon size={20} weight={bookingType === 'PRE_BOOKING' ? 'fill' : 'regular'} />
                  <div className="text-left">
                    <p className="font-bold leading-tight">{t('preBookingLabel')}</p>
                    <p className="text-xs font-normal opacity-70 mt-0.5">{t('preBookingDesc')}</p>
                  </div>
                  {bookingType === 'PRE_BOOKING' && (
                    <div className="ml-auto w-4 h-4 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <div className="w-2 h-2 rounded-full bg-card" />
                    </div>
                  )}
                </button>
              </div>

              {/* Walk-in info banner */}
              {bookingType === 'WALK_IN' && (
                <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-surface border border-done/25 text-sm text-done">
                  <QueueIcon size={18} weight="fill" className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{t('walkInQueueLabel')}</p>
                    <p className="text-xs opacity-75 mt-0.5">{t('walkInQueueDesc')}</p>
                  </div>
                </div>
              )}

              {/* Date picker (only for pre-booking) */}
              {bookingType === 'PRE_BOOKING' && (
                <div className="space-y-4">
                  {/* Horizontal date scroll */}
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                      <CalendarBlankIcon size={16} />
                      <p className="text-sm font-medium">{t('dateLabel')}</p>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x">
                      {dateOptions.map((date) => (
                        <button
                          key={format(date, 'yyyy-MM-dd')}
                          onClick={() => setSelectedDate(date)}
                          className={`flex flex-col items-center shrink-0 snap-start w-[62px] py-2.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                            isDateSelected(date)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-muted-ink hover:border-input'
                          }`}
                        >
                          <p className={`text-xs font-bold uppercase mb-1 ${isDateSelected(date) ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                            {isToday(date) ? t('today') : formatDayLabel(date)}
                          </p>
                          <p className="text-[15px] font-bold leading-none">{formatDisplayDate(date)}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time slots */}
                  <div>
                    <div className="flex items-center gap-2 mb-3 text-muted-foreground">
                      <ClockIcon size={16} />
                      <p className="text-sm font-medium">{t('selectSlotLabel')}</p>
                    </div>

                    {!selectedDoctor ? (
                      <p className="text-sm text-muted-foreground italic">{t('selectDoctorFirst')}</p>
                    ) : isLoadingSlots ? (
                      <div className="flex items-center gap-2 text-muted-foreground text-sm py-4">
                        <SpinnerIcon size={16} className="animate-spin" />
                        <span>{t('loadingSlots')}</span>
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="py-5 px-4 rounded-xl bg-surface border border-border text-center">
                        <p className="text-sm text-muted-foreground font-medium">{t('noSlotsAvailable')}</p>
                        <p className="text-xs text-muted-foreground mt-1">{t('noSlotsDesc')}</p>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 max-w-[500px]">
                        {availableSlots.map((slot: string) => {
                          const isSlotSelected = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              onClick={() => selectSlot(slot)}
                              className={`w-[70px] h-10 rounded-lg text-xs font-bold transition-colors border-2 cursor-pointer ${
                                isSlotSelected
                                  ? 'border-primary bg-card text-primary'
                                  : 'border-border bg-card text-muted-ink hover:border-primary'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  onClick={handleSubmitBooking}
                  disabled={isSubmitting || (bookingType === 'PRE_BOOKING' && !selectedSlot)}
                  className="w-full max-w-[500px] h-12 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <SpinnerIcon size={18} className="animate-spin" />
                      <span>{t('submitting')}</span>
                    </>
                  ) : (
                    bookingType === 'WALK_IN' ? t('submitWalkIn') : t('submitPreBooking')
                  )}
                </button>
              </div>
            </div>
          )}

          {currentStep > 3 && (
            <div className="text-sm font-medium text-foreground flex items-center gap-2 border border-border rounded-lg p-3 w-max pr-8 shadow-sm">
              {bookingType === 'WALK_IN' ? (
                <><QueueIcon size={16} className="text-done" /><span className="font-bold text-done">{t('walkInLabel')}</span></>
              ) : (
                <><CalendarBlankIcon size={16} className="text-primary" /><span className="font-bold">{selectedSlot}</span></>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
