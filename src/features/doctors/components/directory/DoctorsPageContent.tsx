'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDoctors } from '@/features/doctors/hooks/useDoctors';
import { useServices } from '@/features/services/hooks/useServices';
import { DoctorCard } from './DoctorCard';
import { DoctorCardSkeleton } from './DoctorCardSkeleton';
import Image from 'next/image';
import { FunnelIcon, MagnifyingGlassIcon, StarIcon, TrendDownIcon, TrendUpIcon } from '@phosphor-icons/react';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';

interface DoctorsPageContentProps {
  initialSearchParams?: {
    serviceId?: string;
    query?: string;
    date?: string;
  };
}

export function DoctorsPageContent({ initialSearchParams }: DoctorsPageContentProps) {
  const specialtyName = useSpecialtyName();
  const t = useTranslations('doctors');
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(
    initialSearchParams?.serviceId || undefined
  );
  const [searchQuery, setSearchQuery] = useState(initialSearchParams?.query || '');
  const [selectedDate] = useState<string | undefined>(initialSearchParams?.date || undefined);
  const [sortBy, setSortBy] = useState('rating-desc');

  // Fetch active services from API to build dynamic filter buttons
  const { services } = useServices({ isActive: true });

  // Fetch doctors — re-fetches when selectedServiceId changes (backend supports serviceId filter)
  const { doctors, isLoading: isLoadingDoctors } = useDoctors(
    selectedServiceId ? { serviceId: selectedServiceId } : undefined,
  );

  const isLoading = isLoadingDoctors;

  // Client-side search filter on the already-fetched (and backend-filtered) doctors list
  const filteredDoctors = doctors.filter((doctor) =>
    doctor.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doctor.specialties.some((s) => `${s} ${specialtyName(s)}`.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const sortedDoctors = [...filteredDoctors].sort((a, b) => {
    if (sortBy === 'rating-desc') return b.rating - a.rating;
    if (sortBy === 'rating-asc') return a.rating - b.rating;
    if (sortBy === 'exp-desc') return b.yearsOfExperience - a.yearsOfExperience;
    if (sortBy === 'exp-asc') return a.yearsOfExperience - b.yearsOfExperience;
    return 0;
  });

  return (
    <>
      <div className="relative overflow-hidden bg-soft pt-12 sm:pt-20 pb-20 sm:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-soft border border-primary/25 text-primary font-medium text-xs mb-4 sm:mb-6">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              {t('page.worldClassCare')}
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-foreground mb-4 sm:mb-6 tracking-tight leading-tight">
              {t('page.meetOur')} <span className="text-primary">{t('page.specialists')}</span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-ink font-medium leading-relaxed mb-8 sm:mb-10 px-2">
              {t('page.subtitle')}
            </p>
            <div className="bg-card p-2 rounded-3xl shadow-xl max-w-2xl mx-auto border border-border flex flex-row gap-2">
              <div className="flex-1 flex items-center px-4 h-12 sm:h-14 bg-surface rounded-2xl border border-transparent focus-within:border-primary/25 focus-within:bg-card transition-all">
                <MagnifyingGlassIcon size={20} aria-hidden className="mr-2 shrink-0 text-muted-foreground sm:mr-3" />
                <input
                  className="w-full bg-transparent border-none p-0 text-muted-ink placeholder:text-muted-foreground focus:ring-0 font-medium text-sm sm:text-base"
                  placeholder={t('page.searchPlaceholder')}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button className="h-12 sm:h-14 w-12 sm:w-auto sm:px-8 bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl font-bold transition-all shadow-lg active:scale-95 flex items-center justify-center cursor-pointer shrink-0">
                <span className="hidden sm:inline">{t('page.searchButton')}</span>
                <MagnifyingGlassIcon size={20} aria-hidden className="sm:hidden" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <main className="min-h-screen -mt-10 sm:-mt-20 pb-32 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Unified Filter Dropdowns for Mobile & Desktop - Pro Max Design */}
          <div className="bg-card backdrop-blur-xl p-2 md:p-3 rounded-3xl md:rounded-full border border-border shadow-lg mb-8 md:mb-12 max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 md:gap-0">

            <div className="w-full md:w-auto flex items-center flex-1 px-1 md:px-2">
              <div className="w-8 h-8 rounded-full bg-soft items-center justify-center mr-3 shrink-0 hidden md:flex">
                <FunnelIcon size={16} aria-hidden className="text-primary" />
              </div>
              <span className="text-sm font-medium text-muted-foreground mr-3 hidden lg:block whitespace-nowrap">
                {t('page.filterBySpecialty')}:
              </span>
              <Select value={selectedServiceId || 'all'} onValueChange={(val) => setSelectedServiceId(val === 'all' ? undefined : val)}>
                <SelectTrigger className="w-full bg-surface/50 hover:bg-muted/80 border-transparent focus:ring-0 focus:ring-offset-0 rounded-2xl md:rounded-full text-sm font-semibold text-muted-ink transition-colors h-12 md:h-11 cursor-pointer shadow-none">
                  <SelectValue placeholder={t('specialties.all')} />
                </SelectTrigger>
                <SelectContent side="bottom" position="popper" align="start" className="rounded-2xl font-display w-[calc(100vw-32px)] md:w-[320px] max-h-[300px] overflow-y-auto">
                  <SelectItem className="cursor-pointer" value="all">
                    <span className="font-bold text-primary">{t('specialties.all')}</span>
                  </SelectItem>
                  {services.map((service) => (
                    <SelectItem className="cursor-pointer" key={service.id} value={service.id}>
                      {service.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="hidden md:block w-px h-8 bg-fill-strong/60 mx-2 lg:mx-4 shrink-0"></div>

            <div className="w-full md:w-auto flex items-center px-1 md:px-2 shrink-0">
              <span className="text-sm font-medium text-muted-foreground mr-3 hidden md:block whitespace-nowrap">
                {t('page.sortBy')}:
              </span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-[240px] bg-surface/50 hover:bg-muted/80 border-transparent focus:ring-0 focus:ring-offset-0 rounded-2xl md:rounded-full text-sm font-semibold text-muted-ink transition-colors h-12 md:h-11 cursor-pointer shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="bottom" position="popper" align="end" className="rounded-2xl font-display max-h-[300px] overflow-y-auto">
                  <SelectItem className="cursor-pointer" value="rating-desc">
                    <div className="flex items-center gap-2">
                      <StarIcon className="w-4 h-4 text-warn fill-warn shrink-0" />
                      <span className="truncate">{t('page.sortRatingDesc')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem className="cursor-pointer" value="rating-asc">
                    <div className="flex items-center gap-2">
                      <StarIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="truncate">{t('page.sortRatingAsc')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem className="cursor-pointer" value="exp-desc">
                    <div className="flex items-center gap-2">
                      <TrendUpIcon className="w-4 h-4 text-primary shrink-0" />
                      <span className="truncate">{t('page.sortExpDesc')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem className="cursor-pointer" value="exp-asc">
                    <div className="flex items-center gap-2">
                      <TrendDownIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="truncate">{t('page.sortExpAsc')}</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Loading Skeletons */}
            {isLoading &&
              Array.from({ length: 6 }).map((_, index) => (
                <DoctorCardSkeleton key={index} />
              ))}

            {/* Doctors Grid */}
            {!isLoading && sortedDoctors.length > 0 &&
              sortedDoctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} dateQuery={selectedDate} />
              ))}
          </div>

          {/* Empty State */}
          {!isLoading && sortedDoctors.length === 0 && (
            <div className="py-24 text-center bg-card rounded-3xl border border-border">
              <Image
                src="/empty-state/doctors.svg"
                alt=""
                width={150}
                height={150}
                className="mx-auto w-40 h-40 mb-6 opacity-80"
              />
              <h3 className="text-xl font-bold text-foreground mb-2">{t('page.emptyTitle')}</h3>
              <p className="text-base text-muted-foreground max-w-md mx-auto">{t('page.emptyDesc')}</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedServiceId(undefined); }}
                className="mt-6 px-6 py-2.5 bg-muted hover:bg-fill-strong text-muted-ink font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {t('page.clearFilters')}
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
