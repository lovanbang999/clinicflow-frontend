import { useTranslations } from 'next-intl';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';

interface HistoryPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function HistoryPagination({ currentPage, totalPages, onPageChange }: HistoryPaginationProps) {
  const t = useTranslations('emr.history.tabs');
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-border pt-6 mt-6 px-4 sm:px-0">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold border border-border bg-card text-muted-ink disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface transition-all duration-200 active:scale-95 cursor-pointer"
      >
        <CaretLeftIcon className="w-4 h-4" />
        {t('previous')}
      </button>
      
      <div className="flex items-center gap-1.5">
        {Array.from({ length: totalPages }).map((_, idx) => {
          const p = idx + 1;
          return (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`w-9 h-9 rounded-xl text-xs md:text-sm font-bold flex items-center justify-center transition-all cursor-pointer ${
                currentPage === p
                  ? 'bg-primary text-primary-foreground shadow-sm '
                  : 'border border-border bg-card text-muted-ink hover:bg-surface '
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold border border-border bg-card text-muted-ink disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface transition-all duration-200 active:scale-95 cursor-pointer"
      >
        {t('next')}
        <CaretRightIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
