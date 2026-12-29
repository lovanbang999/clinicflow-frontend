'use client';

import { useTranslations } from 'next-intl';
import { useWalkinBooking } from '@/features/walkin-booking/components/WalkinBookingContext';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';

export function Pagination() {
  const t = useTranslations('receptionistWalkinBooking.patient');
  const tIcon = useTranslations('ui.iconButtons');
  const { pagination, isSearching, setPage } = useWalkinBooking();

  if (pagination.totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-2 px-1">
      <div className="text-xs text-muted-foreground font-medium italic">
        {t('showing', { 
          start: (pagination.page - 1) * pagination.limit + 1, 
          end: Math.min(pagination.page * pagination.limit, pagination.total),
          total: pagination.total 
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          aria-label={tIcon('previous')}
          disabled={pagination.page <= 1 || isSearching}
          onClick={() => setPage(pagination.page - 1)}
          className="p-1.5 h-8 w-8 flex items-center justify-center rounded-lg border border-border text-muted-ink hover:bg-surface disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
        >
          <CaretLeftIcon size={16} />
        </button>
        {[...Array(pagination.totalPages)].map((_, i) => {
          const pageNum = i + 1;
          if (
            pagination.totalPages > 6 && 
            pageNum !== 1 && 
            pageNum !== pagination.totalPages && 
            Math.abs(pageNum - pagination.page) > 1
          ) {
            if (pageNum === 2 || pageNum === pagination.totalPages - 1) return <span key={pageNum} className="text-muted-foreground px-0.5 tracking-tighter">...</span>;
            return null;
          }
          return (
            <button
              key={pageNum}
              onClick={() => setPage(pageNum)}
              disabled={isSearching}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                pagination.page === pageNum
                  ? 'bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/25'
                  : 'text-muted-ink hover:bg-muted'
              }`}
            >
              {pageNum}
            </button>
          );
        })}
        <button
          aria-label={tIcon('next')}
          disabled={pagination.page >= pagination.totalPages || isSearching}
          onClick={() => setPage(pagination.page + 1)}
          className="p-1.5 h-8 w-8 flex items-center justify-center rounded-lg border border-border text-muted-ink hover:bg-surface disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
        >
          <CaretRightIcon size={16} />
        </button>
      </div>
    </div>
  );
}
