'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Doctor } from '@/types';
import { UserIcon, CheckCircleIcon, MagnifyingGlassIcon, PencilSimpleIcon, CaretLeftIcon, CaretRightIcon, CurrencyCircleDollarIcon, X } from '@phosphor-icons/react';
import { useWalkinBooking } from '../WalkinBookingContext';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useFormat } from '@/hooks/useFormat';

type PriceRange = 'all' | 'free' | 'under300' | 'over300';

export function DoctorSelectionStep() {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('receptionistWalkinBooking.doctor');
  const doctorName = useDoctorName();
  const {
    currentStep,
    setCurrentStep,
    isStepDone,
    getStepNumberClass,
    doctors,
    isLoadingDoctors,
    bookedDoctorIds,
    selectedDoctor,
    setSelectedDoctor,
  } = useWalkinBooking();

  // Filter & Pagination State
  const [docSearch, setDocSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState<string>('all');
  const [selectedPrice, setSelectedPrice] = useState<PriceRange>('all');
  const [docPage, setDocPage] = useState(1);
  const itemsPerPage = 6;

  // Extract unique specialties
  const allSpecialties = useMemo(() => {
    const specs = new Set<string>();
    doctors.forEach(d => {
      d.specialties?.forEach(s => specs.add(s));
    });
    return Array.from(specs).sort();
  }, [doctors]);

  // Filter logic
  const filteredDoctors = useMemo(() => {
    return doctors.filter(d => {
      const matchSearch = d.fullName.toLowerCase().includes(docSearch.toLowerCase());
      const matchSpec = selectedSpec === 'all' || d.specialties?.includes(selectedSpec);
      
      const fee = Number(d.consultationFee || 0);
      let matchPrice = true;
      if (selectedPrice === 'free') matchPrice = fee === 0;
      else if (selectedPrice === 'under300') matchPrice = fee > 0 && fee < 300000;
      else if (selectedPrice === 'over300') matchPrice = fee >= 300000;

      return matchSearch && matchSpec && matchPrice;
    });
  }, [doctors, docSearch, selectedSpec, selectedPrice]);

  // Pagination logic
  const paginatedDoctors = useMemo(() => {
    const start = (docPage - 1) * itemsPerPage;
    return filteredDoctors.slice(start, start + itemsPerPage);
  }, [filteredDoctors, docPage]);

  const totalDocPages = Math.ceil(filteredDoctors.length / itemsPerPage);

  return (
    <div className={`relative pb-6 w-full min-w-0 overflow-hidden ${!isStepDone(1) && currentStep !== 2 ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="absolute left-[15px] top-[32px] bottom-[-24px] w-px bg-fill-strong" />

      <div className="flex items-start gap-4 w-full">
        <div
          className={`w-8 h-8 rounded-full border-2 text-xs font-bold flex items-center justify-center shrink-0 z-10 transition-colors ${getStepNumberClass(2)} ${currentStep > 2 ? 'cursor-pointer hover:shadow-md' : ''}`}
          onClick={() => { if (currentStep > 2) setCurrentStep(2); }}
        >
          2
        </div>
        <div className="flex-1 pt-1.5 min-w-0 overflow-hidden">
          <div
            className={`mb-4 ${currentStep > 2 ? 'cursor-pointer hover:opacity-80 inline-block transition-opacity' : ''}`}
            onClick={() => { if (currentStep > 2) setCurrentStep(2); }}
          >
            <h3 className="text-lg font-bold text-foreground mb-1">{t('title')}</h3>
            <p className="text-sm text-muted-foreground mb-0">{t('desc')}</p>
          </div>

          {currentStep === 2 ? (
            <div className="space-y-4 w-full">
              {/* Filter Bar */}
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input
                    type="text"
                    placeholder={t('searchPlaceholder')}
                    value={docSearch}
                    onChange={(e) => {
                      setDocSearch(e.target.value);
                      setDocPage(1);
                    }}
                    className="w-full pl-10 pr-10 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
                  />
                  {docSearch && (
                    <button
                      onClick={() => { setDocSearch(''); setDocPage(1); }}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-ink p-0.5 rounded-full hover:bg-fill-strong/50 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className="relative w-full md:w-[180px]">
                  <CurrencyCircleDollarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground z-10" size={18} />
                  <Select
                    value={selectedPrice}
                    onValueChange={(val) => {
                      setSelectedPrice(val as PriceRange);
                      setDocPage(1);
                    }}
                  >
                    <SelectTrigger className="w-full pl-10 h-[42px] bg-surface border-border rounded-xl text-sm focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all cursor-pointer">
                      <SelectValue placeholder={t('allPrices')} />
                    </SelectTrigger>
                    <SelectContent position="popper" sideOffset={4} >
                      <SelectItem value="all">{t('allPrices')}</SelectItem>
                      <SelectItem value="free">{t('freeOnly')}</SelectItem>
                      <SelectItem value="under300">{t('under300')}</SelectItem>
                      <SelectItem value="over300">{t('over300')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Specialty Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar w-full">
                <button
                  onClick={() => {
                    setSelectedSpec('all');
                    setDocPage(1);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                    selectedSpec === 'all'
                      ? 'bg-primary text-primary-foreground border-transparent shadow-sm'
                      : 'bg-card text-muted-ink border-border hover:border-input'
                  }`}
                >
                  {t('allSpecialties')}
                </button>
                {allSpecialties.map(spec => (
                  <button
                    key={spec}
                    onClick={() => {
                      setSelectedSpec(spec);
                      setDocPage(1);
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                      selectedSpec === spec
                        ? 'bg-primary text-primary-foreground border-transparent shadow-sm'
                        : 'bg-card text-muted-ink border-border hover:border-input'
                    }`}
                  >
                    {spec}
                  </button>
                ))}
              </div>

              {isLoadingDoctors ? (
                // Loading skeleton
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="border border-border rounded-xl p-3 flex items-center gap-3 animate-pulse">
                      <div className="w-12 h-12 rounded-full bg-muted shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-muted rounded w-1/2" />
                        <div className="h-3 bg-muted rounded w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredDoctors.length === 0 ? (
                // Empty state
                <div className="py-12 px-4 rounded-2xl bg-surface border border-border text-center">
                  <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <MagnifyingGlassIcon size={32} className="text-muted-foreground" />
                  </div>
                  <p className="text-base font-bold text-foreground">{t('noDoctors')}</p>
                  <p className="text-sm text-muted-foreground mt-1 max-w-[280px] mx-auto">{t('noDocDesc')}</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {paginatedDoctors.map((doctor: Doctor) => {
                      const isSelected = selectedDoctor?.id === doctor.id;
                      const hasBookedToday = bookedDoctorIds.has(doctor.id);

                      // Check availability
                      const getAvailability = () => {
                        if (hasBookedToday) return { status: 'booked', label: t('alreadyBooked'), color: 'amber' };
                        
                        if (doctor.offDays && doctor.offDays.length > 0) {
                          return { status: 'off', label: t('unavailable'), color: 'rose' };
                        }

                        const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
                        const today = days[new Date().getDay()];
                        const worksToday = doctor.workingHours?.some(wh => wh.dayOfWeek === today);
                        
                        if (!worksToday) {
                          return { status: 'no-schedule', label: t('unavailable'), color: 'slate' };
                        }

                        return { status: 'available', label: t('available'), color: 'emerald' };
                      };

                      const availability = getAvailability();
                      const isUnavailable = availability.status !== 'available';

                      const colorClasses: Record<string, string> = {
                        amber: 'bg-warn-soft text-warn border-warn/25',
                        rose: 'bg-destructive-soft text-destructive border-destructive/25',
                        slate: 'bg-surface text-muted-ink border-border',
                        emerald: 'bg-done-soft text-done border-done/25',
                      };

                      const currentColors = colorClasses[availability.color] || colorClasses.slate;

                      return (
                        <div
                          key={doctor.id}
                          onClick={() => {
                            if (isUnavailable) return;
                            setSelectedDoctor(doctor);
                            setCurrentStep(3);
                          }}
                          className={`group border-2 rounded-2xl p-4 flex flex-col transition-all relative cursor-pointer overflow-hidden ${
                            isUnavailable
                              ? 'opacity-60 grayscale select-none border-border bg-surface'
                              : isSelected
                              ? 'border-primary bg-soft ring-4 ring-primary/25'
                              : 'border-border bg-card hover:border-primary hover:shadow-lg '
                          }`}
                        >
                          {isUnavailable && (
                            <div className="absolute top-2 right-2 z-20">
                              <div className={`${currentColors} text-xs font-bold px-2 py-0.5 rounded-md border shadow-sm flex items-center gap-1`}>
                              </div>
                            </div>
                          )}

                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-muted relative border border-border group-hover:border-primary/25 transition-colors">
                              {doctor.avatar
                                ? <Image src={doctor.avatar} alt={doctor.fullName} fill className="object-cover" />
                                : <UserIcon size={24} className="text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-foreground leading-tight text-sm group-hover:text-primary transition-colors truncate">
                                {doctorName(doctor.fullName)}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-1 font-medium truncate">
                                {doctor.specialties?.[0] || t('generalPractitioner')}
                              </p>
                              <p className="text-xs font-bold text-primary mt-2 bg-soft inline-block px-2 py-0.5 rounded-lg border border-primary/25">
                                {t('consultationFee')}: {doctor.consultationFee && Number(doctor.consultationFee) > 0 
                                  ? formats.money(doctor.consultationFee)
                                  : t('free')}
                              </p>
                            </div>
                          </div>

                          <div className="mt-auto pt-3 border-t border-border flex items-center justify-between">
                            {availability.status === 'available' ? (
                              <span className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-done animate-pulse" />
                                <span className="text-xs font-bold text-done">{t('available')}</span>
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-muted-foreground">{availability.label}</span>
                            )}
                            <button
                              className={`h-7 px-3 rounded-lg text-xs font-bold transition-all ${
                                isUnavailable
                                  ? 'bg-muted text-muted-foreground border-border cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-primary text-primary-foreground shadow-md '
                                  : 'bg-card border border-border text-primary hover:bg-primary hover:text-primary-foreground hover:border-transparent'
                              }`}
                            >
                              {isSelected ? t('selectedBtn') : t('selectBtn')}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination Controls */}
                  {totalDocPages > 1 && (
                    <div className="flex items-center justify-center gap-4 pt-4">
                      <button
                        aria-label={tIcon('previous')}
                        onClick={(e) => { e.stopPropagation(); setDocPage(p => Math.max(1, p - 1)); }}
                        disabled={docPage === 1}
                        className="p-1.5 rounded-xl border border-border text-muted-foreground hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                      >
                        <CaretLeftIcon size={16} />
                      </button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalDocPages }).map((_, i) => (
                          <button
                            key={i}
                            onClick={(e) => { e.stopPropagation(); setDocPage(i + 1); }}
                            className={`w-7 h-7 rounded-xl text-xs font-bold transition-all ${
                              docPage === i + 1
                                ? 'bg-primary text-primary-foreground shadow-md '
                                : 'bg-card text-muted-foreground border border-border hover:border-input cursor-pointer'
                            }`}
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>
                      <button
                        aria-label={tIcon('next')}
                        onClick={(e) => { e.stopPropagation(); setDocPage(p => Math.min(totalDocPages, p + 1)); }}
                        disabled={docPage === totalDocPages}
                        className="p-1.5 rounded-xl border border-border text-muted-foreground hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                      >
                        <CaretRightIcon size={16} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            selectedDoctor && (
              <div className="border-2 border-border hover:bg-card hover:border-primary rounded-2xl p-4 flex items-center gap-5 shadow-xl w-full max-w-[600px] animate-in fade-in slide-in-from-top-2 duration-300 relative group overflow-hidden">
                <div className="w-14 h-14 rounded-full bg-soft border-2 border-primary/25 flex items-center justify-center shrink-0 overflow-hidden shadow-inner relative">
                  {selectedDoctor.avatar
                    ? <Image src={selectedDoctor.avatar} alt="" fill className="object-cover" />
                    : <UserIcon size={30} className="text-lab" />
                  }
                </div>
                <div className="flex-1 min-w-0 z-10">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-xs font-medium text-primary bg-soft px-2.5 py-1 rounded-lg border border-primary/25 shadow-sm">
                      {t('selectedBtn')}
                    </span>
                    <h4 className="font-bold text-foreground text-[17px] truncate tracking-tight">{doctorName(selectedDoctor.fullName)}</h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-ink font-semibold">
                    <span>{selectedDoctor.specialties?.[0] || t('generalPractitioner')}</span>
                    <div className="h-1 w-1 rounded-full bg-fill-strong mx-1" />
                    <span className="text-primary">
                      {t('consultationFee')}: {selectedDoctor.consultationFee && Number(selectedDoctor.consultationFee) > 0 
                        ? formats.money(selectedDoctor.consultationFee)
                        : t('free')}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0 z-10">
                  <CheckCircleIcon weight="fill" className="text-primary w-5 h-5" />
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:underline"
                  >
                    <PencilSimpleIcon size={12} /> {t('changeBtn')}
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
