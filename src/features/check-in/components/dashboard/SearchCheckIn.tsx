'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { 
  MagnifyingGlassIcon, 
  UserCircleIcon, 
  UserCheckIcon,
  PlusIcon
} from '@phosphor-icons/react';
import { useReceptionistDashboard } from '@/features/check-in/hooks/useReceptionistDashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import { useDebounce } from '@/hooks/useDebounce';

export function SearchCheckIn() {
  const t = useTranslations('receptionistOverview.searchCheckIn');
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  
  const { 
    searchResults, 
    loadingSearch, 
    searchBookings, 
    checkIn, 
    isCheckingIn 
  } = useReceptionistDashboard();

  useEffect(() => {
    searchBookings(debouncedQuery);
  }, [debouncedQuery, searchBookings]);

  return (
    <div className="lg:col-span-7 bg-card rounded-2xl border border-border shadow-sm p-6 flex flex-col min-h-[400px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MagnifyingGlassIcon className="text-muted-foreground h-5 w-5" />
          <h3 className="font-bold text-foreground">{t('title')}</h3>
        </div>
        <Link 
          href="/receptionist/walkin-booking"
          className="inline-flex items-center gap-1.5 text-primary hover:text-primary font-bold text-sm bg-soft hover:bg-soft px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <PlusIcon size={14} />
          {t('walkIn')}
        </Link>
      </div>
      
      <div className="relative mb-6">
        <MagnifyingGlassIcon className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${loadingSearch ? 'text-primary animate-pulse' : 'text-muted-foreground'}`} />
        <input 
          className="w-full pl-12 pr-4 py-4 bg-surface border-0 rounded-xl focus:ring-2 focus:ring-primary/25 text-foreground placeholder-muted-foreground transition-shadow outline-none cursor-text" 
          placeholder={t('placeholder')} 
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      
      <div className="flex-1 overflow-y-auto max-h-[300px]">
        {loadingSearch ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : searchResults.length > 0 ? (
          <div className="space-y-3">
            {searchResults.map((booking) => (
              <div 
                key={booking.id} 
                className="flex items-center justify-between p-4 bg-surface/50 rounded-xl border border-border hover:border-primary/25 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-card rounded-full flex items-center justify-center border border-border shrink-0">
                    <UserCircleIcon className="text-muted-foreground h-6 w-6" weight="fill" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground">{booking.patientProfile?.fullName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-soft text-primary px-1.5 py-0.5 rounded font-medium">{booking.bookingCode}</span>
                      <span className="text-xs text-muted-foreground font-medium">{booking.patientProfile?.phone}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => checkIn(booking.id)}
                  disabled={isCheckingIn}
                  className="inline-flex items-center gap-2 bg-done-soft text-done hover:bg-done-soft px-4 py-2 rounded-lg text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                >
                  <UserCheckIcon weight="fill" size={16} />
                  {t('checkIn')}
                </button>
              </div>
            ))}
          </div>
        ) : query ? (
          <div className="h-full flex flex-col items-center justify-center py-8 text-center">
             <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mb-4">
               <MagnifyingGlassIcon className="text-muted-foreground h-10 w-10" />
             </div>
             <p className="text-muted-foreground text-sm font-medium">{t('noResults')}</p>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center py-8 text-center">
            <div className="w-32 h-32 bg-surface rounded-full flex items-center justify-center mb-6">
              <UserCircleIcon className="text-muted-foreground h-16 w-16" />
            </div>
            <p className="text-muted-foreground font-medium max-w-[240px] leading-relaxed">{t('emptyState')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
