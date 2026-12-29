'use client';

import { useTranslations } from 'next-intl';
import { MagnifyingGlassIcon, X } from '@phosphor-icons/react';
import { useWalkinBooking } from '@/features/walkin-booking/components/WalkinBookingContext';

export function SearchSection() {
  const t = useTranslations('receptionistWalkinBooking.patient');
  const {
    searchQuery,
    setSearchQuery,
    handleSearchPatient,
    isSearching,
    setShowCreateForm
  } = useWalkinBooking();

  return (
    <div className="flex flex-wrap gap-2">
      <div className="relative min-w-48 flex-1 basis-full sm:basis-0">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          <MagnifyingGlassIcon className="text-muted-foreground" size={18} />
        </div>
        <input
          type="text"
          placeholder={t('searchPlaceholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-11 bg-card border border-border rounded-xl pl-10 pr-10 text-sm focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/25 transition-shadow shadow-sm"
          onKeyDown={(e) => e.key === 'Enter' && handleSearchPatient()}
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-ink p-0.5 rounded-full hover:bg-fill-strong/50 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <button
        onClick={() => handleSearchPatient(1)}
        disabled={isSearching}
        className="h-11 px-5 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center min-w-[100px] cursor-pointer"
      >
        {isSearching ? '...' : t('searchBtn')}
      </button>
      <button
        type="button"
        onClick={() => setShowCreateForm(true)}
        className="h-11 shrink-0 whitespace-nowrap px-5 border-2 border-primary text-primary rounded-xl text-sm font-bold hover:bg-soft transition-colors flex items-center justify-center min-w-[102px] cursor-pointer whitespace-nowrap"
      >
        {t('createBtn')}
      </button>
    </div>
  );
}
