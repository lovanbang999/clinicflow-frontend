'use client';

import { useDoctorName } from '@/hooks/useDoctorName';
import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  MagnifyingGlassIcon,
  CheckCircleIcon,
  FlaskIcon,
  UserIcon,
  PencilSimpleIcon,
  CaretLeftIcon,
  CaretRightIcon,
  TestTubeIcon,
  HeartbeatIcon,
  CameraIcon,
  BrainIcon,
  ArrowRightIcon,
  XCircleIcon,
  X,
} from '@phosphor-icons/react';
import { useWalkinBooking } from '../WalkinBookingContext';
import { Doctor, Service } from '@/types';
import { useFormat } from '@/hooks/useFormat';

type ServiceCategory = 'all' | 'LAB' | 'IMAGING' | 'SPECIALIST' | 'FUNCTION';

const ITEMS_PER_PAGE = 8;



export function DirectServiceStep() {
  const tIcon = useTranslations('ui.iconButtons');
  const formats = useFormat();
  const t = useTranslations('receptionistWalkinBooking.directService');
  const doctorName = useDoctorName();
  const {
    currentStep,
    setCurrentStep,
    isStepDone,
    getStepNumberClass,
    allServices,
    isLoadingServices,
    selectedServices,
    toggleService,
    dutyDoctor,
    setDutyDoctor,
    serviceAssignments,
    setServiceAssignment,
    bookedDoctorIds,
    doctors,
    isLoadingDoctors,
    isSubmitting,
    selectedPatient,
  } = useWalkinBooking();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [page, setPage] = useState(1);
  const [docSearch, setDocSearch] = useState('');
  const [docPage, setDocPage] = useState(1);
  // Which specialist service's doctor picker is open
  const [openPickerServiceId, setOpenPickerServiceId] = useState<string | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');

  // Filter services
  const filteredServices = useMemo(() => {
    return allServices.filter(svc => {
      const matchSearch = svc.name.toLowerCase().includes(search.toLowerCase());
      let matchCat = true;
      
      if (activeCategory !== 'all') {
        const catType = svc.category?.type ?? '';
        matchCat = catType === activeCategory;
      }
      
      return matchSearch && matchCat;
    });
  }, [allServices, search, activeCategory]);

  const paginatedServices = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredServices, page]);

  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);

  // Filter doctors for duty doctor selection
  const filteredDoctors = useMemo(() => {
    return doctors.filter(d =>
      d.fullName.toLowerCase().includes(docSearch.toLowerCase())
    );
  }, [doctors, docSearch]);

  const paginatedDoctors = useMemo(() => {
    const start = (docPage - 1) * 4;
    return filteredDoctors.slice(start, start + 4);
  }, [filteredDoctors, docPage]);

  const totalDocPages = Math.ceil(filteredDoctors.length / 4);

  const totalAmount = selectedServices.reduce((sum, s) => sum + Number(s.price ?? 0), 0);
  const isStepComplete = isStepDone(2);
  const isActive = currentStep === 2;

  // Services requiring doctor assignment
  const specialistServices = selectedServices.filter(s => s.performerType === 'DOCTOR');

  const categories: { key: ServiceCategory; label: string; icon: React.ReactNode }[] = [
    { key: 'all', label: t('catAll'), icon: <FlaskIcon size={12} /> },
    { key: 'SPECIALIST', label: t('catSpecialist'), icon: <BrainIcon size={12} /> },
    { key: 'LAB', label: t('catLab'), icon: <TestTubeIcon size={12} /> },
    { key: 'IMAGING', label: t('catImaging'), icon: <CameraIcon size={12} /> },
    { key: 'FUNCTION', label: t('catFunction'), icon: <HeartbeatIcon size={12} /> },
  ];

  // Doctors filtered for a specific specialist service picker
  const getPickerDoctors = (svc: Service) => {
    const catName = svc.category?.name?.toLowerCase() ?? '';
    return doctors.filter(d => {
      const matchSearch = pickerSearch === '' || d.fullName.toLowerCase().includes(pickerSearch.toLowerCase());
      const matchSpec = d.specialties.some(sp => catName.includes(sp.toLowerCase()) || sp.toLowerCase().includes(catName.split(' ')[0]));
      return matchSearch && (matchSpec || pickerSearch !== '');
    });
  };

  const handleSubmit = () => {
    if (!selectedPatient || selectedServices.length === 0 || !dutyDoctor) return;
    setCurrentStep(3);
    // The actual submit is triggered in AppointmentTimeStep
  };

  return (
    <div className={`relative pb-6 w-full min-w-0 overflow-hidden ${!isStepDone(1) && currentStep !== 2 ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="absolute left-[15px] top-[32px] bottom-[-24px] w-px bg-fill-strong" />

      <div className="flex items-start gap-4 w-full">
        {/* Step Number */}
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
            <p className="text-sm text-muted-foreground">{t('desc')}</p>
          </div>

          {isActive ? (
            <div className="space-y-5 w-full">
              {/* === SERVICE SELECTION === */}
              <div>
                {/* Search + Category Tabs */}
                <div className="flex flex-col gap-2 mb-3">
                  <div className="relative">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                    <input
                      type="text"
                      placeholder={t('searchPlaceholder')}
                      value={search}
                      onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                      className="w-full pl-9 pr-10 py-2.5 bg-surface border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
                    />
                    {search && (
                      <button
                        onClick={() => { setSearch(''); setPage(1); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-ink transition-colors p-0.5 rounded-full hover:bg-fill-strong/50"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {categories.map(cat => (
                      <button
                        key={cat.key}
                        onClick={() => { setActiveCategory(cat.key); setPage(1); }}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                          activeCategory === cat.key
                            ? 'bg-primary text-primary-foreground border-transparent shadow-sm'
                            : 'bg-card text-muted-ink border-border hover:border-input'
                        }`}
                      >
                        {cat.icon}
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Summary Chip */}
                {selectedServices.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {selectedServices.map(svc => (
                      <span
                        key={svc.id}
                        className="flex items-center gap-1 px-2.5 py-1 bg-soft text-primary text-xs font-bold rounded-lg border border-primary/25"
                      >
                        {svc.name}
                        <button
                          aria-label={tIcon('remove')}
                          onClick={() => toggleService(svc)}
                          className="hover:text-primary cursor-pointer"
                        >
                          <XCircleIcon size={13} weight="fill" />
                        </button>
                      </span>
                    ))}
                    {totalAmount > 0 && (
                      <span className="ml-auto text-xs font-bold text-primary flex items-center">
                        {formats.money(totalAmount)}
                      </span>
                    )}
                  </div>
                )}

                {/* Service Grid */}
                {isLoadingServices ? (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="border border-border rounded-xl p-3 flex items-center gap-2 animate-pulse h-14">
                        <div className="w-8 h-8 rounded-lg bg-muted shrink-0" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 bg-muted rounded w-2/3" />
                          <div className="h-2 bg-muted rounded w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredServices.length === 0 ? (
                  <div className="py-10 px-4 rounded-2xl bg-surface border border-border text-center">
                    <p className="text-sm font-bold text-muted-ink">{t('noServices')}</p>
                    <p className="text-xs text-muted-foreground mt-1">{t('noServicesDesc')}</p>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                      {paginatedServices.map((svc: Service) => {
                        const isSelected = selectedServices.some(s => s.id === svc.id);
                        const isTechnician = svc.performerType === 'TECHNICIAN';

                        return (
                          <div
                            key={svc.id}
                            onClick={() => toggleService(svc)}
                            className={`group border-2 rounded-xl p-3 flex items-center gap-3 cursor-pointer transition-all ${
                              isSelected
                                ? 'border-primary bg-soft shadow-sm'
                                : 'border-border bg-card hover:border-primary/25 hover:shadow-sm'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected ? 'bg-primary' : 'bg-muted'
                            }`}>
                              {isTechnician
                                ? <TestTubeIcon size={14} weight="fill" className={isSelected ? 'text-primary-foreground' : 'text-muted-foreground'} />
                                : <UserIcon size={14} weight="fill" className={isSelected ? 'text-primary-foreground' : 'text-muted-foreground'} />
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-bold truncate ${isSelected ? 'text-foreground' : 'text-muted-ink'}`}>
                                {svc.name}
                              </p>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                                  isTechnician ? 'bg-soft text-primary' : 'bg-done-soft text-done'
                                }`}>
                                  {isTechnician ? t('technicianBadge') : t('doctorBadge')}
                                </span>
                                {svc.price && Number(svc.price) > 0 && (
                                  <span className="text-xs text-muted-foreground font-semibold">
                                    {formats.money(svc.price)}
                                  </span>
                                )}
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircleIcon size={18} weight="fill" className="text-primary shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 pt-3">
                        <button
                          aria-label={tIcon('previous')}
                          onClick={(e) => { e.stopPropagation(); setPage(p => Math.max(1, p - 1)); }}
                          disabled={page === 1}
                          className="p-1.5 rounded-xl border border-border text-muted-foreground hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                          <CaretLeftIcon size={14} />
                        </button>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: totalPages }).map((_, i) => (
                            <button
                              key={i}
                              onClick={() => setPage(i + 1)}
                              className={`w-7 h-7 rounded-xl text-xs font-bold transition-all ${
                                page === i + 1
                                  ? 'bg-primary text-primary-foreground shadow-sm'
                                  : 'bg-card text-muted-foreground border border-border hover:border-input cursor-pointer'
                              }`}
                            >
                              {i + 1}
                            </button>
                          ))}
                        </div>
                        <button
                          aria-label={tIcon('next')}
                          onClick={(e) => { e.stopPropagation(); setPage(p => Math.min(totalPages, p + 1)); }}
                          disabled={page === totalPages}
                          className="p-1.5 rounded-xl border border-border text-muted-foreground hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                          <CaretRightIcon size={14} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* === PER-SERVICE SPECIALIST DOCTOR ASSIGNMENT (Issue 2) === */}
              {specialistServices.length > 0 && (
                <div className="border-t border-border pt-5 space-y-3">
                  <div>
                    <p className="text-xs font-bold text-foreground">{t('performer')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('performerDesc')}</p>
                  </div>
                  {specialistServices.map((svc: Service) => {
                    const assignedDoctorId = serviceAssignments[svc.id];
                    const assignedDoctor = doctors.find(d => d.id === assignedDoctorId);
                    const isPickerOpen = openPickerServiceId === svc.id;
                    const pickerDoctors = isPickerOpen ? getPickerDoctors(svc) : [];

                    return (
                      <div key={svc.id} className="rounded-xl border border-border overflow-hidden">
                        {/* Service row */}
                        <div className="flex items-center justify-between px-3 py-2.5 bg-surface">
                          <div className="flex items-center gap-2">
                            <UserIcon size={13} className="text-done shrink-0" />
                            <span className="text-xs font-bold text-muted-ink">{svc.name}</span>
                          </div>
                          <button
                            onClick={() => {
                              if (isPickerOpen) {
                                setOpenPickerServiceId(null);
                              } else {
                                setOpenPickerServiceId(svc.id);
                                setPickerSearch('');
                              }
                            }}
                            className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
                          >
                            {assignedDoctor ? (
                              <><CheckCircleIcon size={13} weight="fill" />{doctorName(assignedDoctor.fullName)}</>
                            ) : (
                              <span className="text-warn">{t('noPerformer')}</span>
                            )}
                          </button>
                        </div>

                        {/* Doctor picker dropdown */}
                        {isPickerOpen && (
                          <div className="p-3 border-t border-border">
                            <div className="relative mb-2">
                              <MagnifyingGlassIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={13} />
                              <input
                                autoFocus
                                type="text"
                                placeholder={t('searchDoctor')}
                                value={pickerSearch}
                                onChange={e => setPickerSearch(e.target.value)}
                                className="w-full pl-8 pr-8 py-1.5 bg-surface border border-border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-primary/25 focus:border-primary transition-all"
                              />
                              {pickerSearch && (
                                <button
                                  onClick={() => setPickerSearch('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-ink p-0.5 rounded-full hover:bg-fill-strong/50"
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto">
                              {pickerDoctors.length === 0 ? (
                                <p className="col-span-2 text-center text-xs text-muted-foreground py-3">{t('noDoctor')}</p>
                              ) : pickerDoctors.slice(0, 6).map((doc: Doctor) => {
                                const isChosen = assignedDoctorId === doc.id;
                                return (
                                  <button
                                    key={doc.id}
                                    onClick={() => {
                                      setServiceAssignment(svc.id, isChosen ? null : doc.id);
                                      setOpenPickerServiceId(null);
                                    }}
                                    className={`flex items-center gap-2 p-2 rounded-lg text-left transition-all border ${
                                      isChosen
                                        ? 'border-primary bg-soft'
                                        : 'border-border hover:border-primary/25 hover:bg-surface'
                                    }`}
                                  >
                                    <div className="w-6 h-6 rounded-full bg-muted relative shrink-0 overflow-hidden">
                                      {doc.avatar
                                        ? <Image src={doc.avatar} alt={doc.fullName} fill className="object-cover" />
                                        : <UserIcon size={12} className="text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                                      }
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-bold text-muted-ink truncate">{doc.fullName}</p>
                                      <p className="text-xs text-muted-foreground truncate">{doc.specialties?.[0] ?? t('general')}</p>
                                    </div>
                                    {isChosen && <CheckCircleIcon size={14} weight="fill" className="text-primary shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* === DUTY DOCTOR SELECTION === */}
              <div className="border-t border-border pt-5">
                <div className="flex items-start gap-2 mb-3">
                  <div>
                    <p className="text-xs font-bold text-foreground">{t('dutyDoctorLabel')}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{t('dutyDoctorNote')}</p>
                  </div>
                </div>

                {/* Doctor search */}
                <div className="relative mb-3">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                  <input
                    type="text"
                    placeholder={t('searchDuty')}
                    value={docSearch}
                    onChange={(e) => { setDocSearch(e.target.value); setDocPage(1); }}
                    className="w-full pl-8 pr-8 py-2 bg-surface border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all"
                  />
                  {docSearch && (
                    <button
                      onClick={() => { setDocSearch(''); setDocPage(1); }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-ink p-0.5 rounded-full hover:bg-fill-strong/50"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {isLoadingDoctors ? (
                  <div className="grid grid-cols-2 gap-2">
                    {[1, 2].map(i => (
                      <div key={i} className="border border-border rounded-xl p-3 animate-pulse h-14" />
                    ))}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {paginatedDoctors.map((doctor: Doctor) => {
                        const isSelected = dutyDoctor?.id === doctor.id;
                        const isBooked = bookedDoctorIds.has(doctor.id);
                        return (
                          <div
                            key={doctor.id}
                            onClick={() => !isBooked && setDutyDoctor(doctor)}
                            className={`group border-2 rounded-xl p-3 flex items-center gap-3 transition-all ${
                              isBooked
                                ? 'border-border bg-surface opacity-60 cursor-not-allowed'
                                : isSelected
                                  ? 'border-primary bg-soft shadow-sm cursor-pointer'
                                  : 'border-border bg-card hover:border-primary/25 hover:shadow-sm cursor-pointer'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-muted relative">
                              {doctor.avatar
                                ? <Image src={doctor.avatar} alt={doctor.fullName} fill className="object-cover" />
                                : <UserIcon size={16} className="text-muted-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                              }
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-xs font-bold truncate ${isSelected ? 'text-foreground' : 'text-muted-ink'}`}>
                                {doctorName(doctor.fullName)}
                              </p>
                              {isBooked ? (
                                <span className="text-xs font-bold text-warn bg-warn-soft px-1.5 py-0.5 rounded-md">{t('hasShift')}</span>
                              ) : (
                                <p className="text-xs text-muted-foreground truncate">{doctor.specialties?.[0] ?? t('general')}</p>
                              )}
                            </div>
                            {isSelected && !isBooked && (
                              <CheckCircleIcon size={16} weight="fill" className="text-primary shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {totalDocPages > 1 && (
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          aria-label={tIcon('previous')}
                          onClick={() => setDocPage(p => Math.max(1, p - 1))}
                          disabled={docPage === 1}
                          className="p-1.5 rounded-xl border border-border text-muted-foreground hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                          <CaretLeftIcon size={12} />
                        </button>
                        <span className="text-xs text-muted-foreground font-bold">{docPage}/{totalDocPages}</span>
                        <button
                          aria-label={tIcon('next')}
                          onClick={() => setDocPage(p => Math.min(totalDocPages, p + 1))}
                          disabled={docPage === totalDocPages}
                          className="p-1.5 rounded-xl border border-border text-muted-foreground hover:bg-surface disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                        >
                          <CaretRightIcon size={12} />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Flow Note */}
              <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-soft border border-primary/25">
                <ArrowRightIcon size={14} className="text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-primary leading-relaxed font-medium">{t('flowNote')}</p>
              </div>

              {/* Next Button */}
              <button
                onClick={handleSubmit}
                disabled={!isStepComplete || isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3.5 rounded-xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowRightIcon size={16} />
                {t('nextTime')}
              </button>
            </div>
          ) : (
            /* Collapsed summary view */
            isStepComplete && (
              <div className="border-2 border-border hover:border-primary rounded-2xl p-4 flex items-center gap-4 shadow-sm w-full max-w-[600px] animate-in fade-in slide-in-from-top-2 duration-300 group transition-all">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-primary bg-soft px-2 py-0.5 rounded-lg border border-primary/25">
                      {t('serviceCount', { count: selectedServices.length })}
                    </span>
                    {dutyDoctor && (
                      <span className="text-xs text-muted-foreground font-medium truncate">
                        · {doctorName(dutyDoctor.fullName)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {selectedServices.slice(0, 3).map(s => (
                      <span key={s.id} className="text-xs text-muted-ink bg-muted px-2 py-0.5 rounded-md font-medium">
                        {s.name}
                      </span>
                    ))}
                    {selectedServices.length > 3 && (
                      <span className="text-xs text-muted-foreground font-medium">{t('more', { count: selectedServices.length - 3 })}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <CheckCircleIcon weight="fill" className="text-primary w-5 h-5" />
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="text-xs font-bold text-primary hover:text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:underline"
                  >
                    <PencilSimpleIcon size={12} /> {t('change')}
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
