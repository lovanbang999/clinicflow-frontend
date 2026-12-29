'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { ServiceSelector } from '@/features/booking/components/ServiceSelector';
import { DoctorSelector } from '@/features/booking/components/DoctorSelector';
import { DatePicker } from '@/features/booking/components/DatePicker';
import { TimeSlotGrid } from '@/features/booking/components/TimeSlotGrid';
import { BookingConfirmation } from '@/features/booking/components/BookingConfirmation';
import { FlowSelection } from '@/features/booking/components/FlowSelection';
import { useBookingStore, BookingStep } from '@/features/booking/store/bookingStore';
import { useDoctor } from '@/features/doctors/hooks/useDoctor';
import { useService } from '@/features/services/hooks/useService';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, LightbulbIcon, MagnifyingGlassIcon, RobotIcon } from '@phosphor-icons/react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

function BookingPageContent() {
  const tIcon = useTranslations('ui.iconButtons');
  const currentStep = useBookingStore((s) => s.currentStep);
  const nextStep = useBookingStore((s) => s.nextStep);
  const previousStep = useBookingStore((s) => s.previousStep);
  const selectedService = useBookingStore((s) => s.selectedService);
  const selectedDoctor = useBookingStore((s) => s.selectedDoctor);
  const selectedDate = useBookingStore((s) => s.selectedDate);
  const selectedTimeSlot = useBookingStore((s) => s.selectedTimeSlot);

  const bookingType = useBookingStore((s) => s.bookingType);
  const [searchQuery, setSearchQuery] = useState('');

  const t = useTranslations('booking');
  const doctorName = useDoctorName();

  // Prefill logic from query parameters
  const searchParams = useSearchParams();
  const doctorIdQuery = searchParams.get('doctorId');
  const serviceIdQuery = searchParams.get('serviceId');
  const dateQuery = searchParams.get('date');

  const { doctor, isLoading: isLoadingDoctor } = useDoctor(doctorIdQuery || '');
  const { service, isLoading: isLoadingService } = useService(serviceIdQuery || '');

  const setSelectedDoctor = useBookingStore((s) => s.setSelectedDoctor);
  const setSelectedService = useBookingStore((s) => s.setSelectedService);
  const setSelectedDate = useBookingStore((s) => s.setSelectedDate);
  const setBookingType = useBookingStore((s) => s.setBookingType);
  const setCurrentStep = useBookingStore((s) => s.setCurrentStep);

  const hasPrefilled = useRef(false);

  useEffect(() => {
    if (hasPrefilled.current) return;

    // Check if we are waiting for API results before starting prefill
    const isDoctorLoading = doctorIdQuery ? isLoadingDoctor || !doctor : false;
    const isServiceLoading = serviceIdQuery ? isLoadingService || !service : false;

    if (isDoctorLoading || isServiceLoading) return;

    let targetStep: number | null = null;

    if (serviceIdQuery && service) {
      setBookingType('SPECIALIST');
      setSelectedService(service);
      targetStep = 2; // Go to doctor selection
    }

    if (doctorIdQuery && doctor) {
      setBookingType('SPECIALIST');
      setSelectedDoctor(doctor);
      targetStep = 3; // Go to date selection
    }

    if (dateQuery) {
      const parsedDate = new Date(dateQuery);
      parsedDate.setHours(12, 0, 0, 0);
      if (!isNaN(parsedDate.getTime())) {
        setSelectedDate(parsedDate);
        if (doctorIdQuery && doctor) {
          targetStep = 4; // Go to time selection
        }
      }
    }

    if (targetStep !== null) {
      setCurrentStep(targetStep as BookingStep);
      hasPrefilled.current = true;
    }
  }, [
    doctorIdQuery,
    serviceIdQuery,
    dateQuery,
    doctor,
    service,
    isLoadingDoctor,
    isLoadingService,
    setBookingType,
    setSelectedService,
    setSelectedDoctor,
    setSelectedDate,
    setCurrentStep,
  ]);

  const canProceed =
    currentStep === 0
      ? !!bookingType
      : currentStep === 1
        ? !!selectedService
        : currentStep === 2
          ? !!selectedDoctor
          : currentStep === 3
            ? !!selectedDate
            : currentStep === 4
              ? !!selectedTimeSlot
              : true;

  const steps = [
    { number: 0, label: t('stepLabels.type') },
    ...(bookingType === 'SPECIALIST' ? [{ number: 1, label: t('stepLabels.service') }] : []),
    { number: 2, label: t('stepLabels.doctor') },
    { number: 3, label: t('stepLabels.date') },
    { number: 4, label: t('stepLabels.time') },
    { number: 5, label: t('stepLabels.confirmation') },
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <FlowSelection />;
      case 1:
        return <ServiceSelector searchQuery={searchQuery} />;
      case 2:
        return <DoctorSelector />;
      case 3:
        return <DatePicker />;
      case 4:
        return <TimeSlotGrid />;
      case 5:
        return <BookingConfirmation />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-20 md:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 md:pt-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-8 md:mb-10">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-2">
              {currentStep === 0 && t('selection.title')}
              {currentStep === 1 && t('stepTitles.service')}
              {currentStep === 2 && t('stepTitles.doctor')}
              {currentStep === 3 && t('stepTitles.date')}
              {currentStep === 4 && t('stepTitles.time')}
              {currentStep === 5 && t('stepTitles.confirmation')}
            </h1>
            <p className="text-muted-foreground font-medium text-xs sm:text-sm md:text-base">
              {currentStep === 0 && (
                !bookingType
                  ? t('subtitle')
                  : bookingType === 'CONSULTATION'
                    ? t('selection.consultation.subtitle')
                    : t('selection.specialist.subtitle')
              )}
              {currentStep === 1 && t('stepSubtitles.service')}
              {currentStep === 2 && t('stepSubtitles.doctor')}
              {currentStep === 3 && t('stepSubtitles.date')}
              {currentStep === 4 && t('stepSubtitles.time')}
              {currentStep === 5 && t('stepSubtitles.confirmation')}
            </p>
          </div>

          {currentStep === 1 && (
            <div className="relative group w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <MagnifyingGlassIcon size={20} aria-hidden className="text-muted-foreground transition-colors group-focus-within:text-primary" />
              </div>
              <input
                type="text"
                placeholder={t('searchServices')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 rounded-2xl border border-border focus:border-primary focus:ring-4 focus:ring-primary/25 transition-all outline-none text-sm font-medium"
              />
            </div>
          )}
        </div>

        {/* AI Assist Banner — only at step 0 */}
        {currentStep === 0 && (
          <Link
            href="/patient/chat"
            className="group flex items-center gap-3 mb-6 sm:mb-8 px-4 py-3 rounded-2xl bg-soft border border-primary/25 hover:bg-soft hover:border-primary/25 transition-all duration-200 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-soft group-hover:bg-soft flex items-center justify-center flex-shrink-0 transition-colors">
              <RobotIcon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-muted-ink flex items-center gap-1.5">
                {t('aiSuggestion.title')}
                <LightbulbIcon className="h-3.5 w-3.5 text-primary" />
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t('aiSuggestion.desc')}
              </p>
            </div>
            <span className="text-xs font-bold text-primary flex items-center gap-1 group-hover:translate-x-0.5 transition-transform flex-shrink-0">
              {t('aiSuggestion.cta')}
              <ArrowRightIcon className="h-3 w-3" />
            </span>
          </Link>
        )}

        {/* Stepper */}
        <div className="flex items-center md:justify-center gap-1.5 sm:gap-3 mb-8 sm:mb-10 md:mb-12 overflow-x-auto no-scrollbar pb-2 sm:pb-0">
          {steps.map((step, idx) => (
            <div key={step.number} className="flex items-center shrink-0">
              <div className={cn(
                "flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl transition-all duration-300 border-2",
                currentStep === step.number
                  ? "bg-primary border-primary text-primary-foreground shadow-lg "
                  : currentStep > step.number
                    ? "bg-done-soft border-done/25 text-done "
                    : "bg-card border-border text-muted-foreground "
              )}>
                <span className="text-xs sm:text-sm font-medium italic">
                  {currentStep > step.number ? <CheckIcon size={16} weight="bold" aria-hidden /> : `0${idx + 1}`}
                </span>
                <span className="text-xs sm:text-xs font-medium whitespace-nowrap">
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={cn(
                  "w-4 sm:w-6 md:w-8 h-0.5 mx-1.5 sm:mx-2 rounded-full",
                  currentStep > step.number ? "bg-done-soft " : "bg-muted "
                )}></div>
              )}
            </div>
          ))}
        </div>

        {/* Content Area */}
        <div className="mb-12 min-h-[400px] pb-44 md:pb-40">
          {renderStepContent()}
        </div>

        {/* Navigation Footer - Sticky Glassmorphism */}
        <div className="fixed bottom-20 left-0 right-0 z-40 px-4 pb-3 sm:px-6 md:bottom-0 md:pb-8 lg:px-8 pointer-events-none">
          <div className="max-w-7xl mx-auto pointer-events-auto">
            <div className={cn(
              "bg-card backdrop-blur-xl border border-border rounded-2xl sm:rounded-2xl p-2.5 sm:p-3 shadow-float transition-all duration-500",
              "flex items-center justify-between gap-4"
            )}>
              {/* Desktop Summary - Only visible from md up */}
              <div className="hidden md:flex items-center gap-6 pl-4 flex-1 overflow-hidden">
                <button
                  onClick={previousStep}
                  disabled={currentStep === 0}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0",
                    currentStep === 0
                      ? "invisible"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50 "
                  )}
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                  {t('back')}
                </button>

                <div className="h-8 w-px bg-fill-strong/60 shrink-0"></div>

                <div className="flex items-center gap-6 overflow-hidden">
                  {selectedService && (
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-medium text-muted-foreground leading-none mb-1">{t('stepLabels.service')}</span>
                      <span className="text-sm font-bold text-muted-ink truncate">{selectedService.name}</span>
                    </div>
                  )}
                  {selectedDoctor && currentStep > 2 && (
                    <div className="flex flex-col min-w-0 border-l border-border pl-6">
                      <span className="text-xs font-medium text-muted-foreground leading-none mb-1">{t('stepLabels.doctor')}</span>
                      <span className="text-sm font-bold text-muted-ink truncate">{doctorName(selectedDoctor.fullName)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile Back Button */}
              <button
                aria-label={tIcon('back')}
                onClick={previousStep}
                disabled={currentStep === 0}
                className={cn(
                  "md:hidden flex items-center justify-center w-12 h-12 rounded-2xl transition-all active:scale-95 cursor-pointer shrink-0",
                  currentStep === 0
                    ? "invisible"
                    : "text-muted-foreground bg-muted/50 "
                )}
              >
                <ArrowLeftIcon className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4 shrink-0">
                {currentStep < 5 && (
                  <button
                    onClick={nextStep}
                    disabled={!canProceed}
                    className={cn(
                      "group flex items-center gap-2 px-8 sm:px-10 py-3.5 sm:py-4 rounded-2xl sm:rounded-2xl text-sm font-bold transition-all active:scale-95 shadow-2xl cursor-pointer overflow-hidden relative",
                      !canProceed
                        ? "bg-muted text-muted-foreground cursor-not-allowed shadow-none"
                        : "bg-primary hover:bg-primary/90 text-primary-foreground "
                    )}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {t('continue')}
                      <ArrowRightIcon className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    }>
      <BookingPageContent />
    </Suspense>
  );
}
