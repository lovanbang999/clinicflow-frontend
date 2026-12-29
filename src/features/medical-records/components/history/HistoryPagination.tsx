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
    <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-6 mt-6 px-4 sm:px-0">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200 active:scale-95 cursor-pointer"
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
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/10'
                  : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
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
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200 active:scale-95 cursor-pointer"
      >
        {t('next')}
        <CaretRightIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
