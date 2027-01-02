import type { ReactNode } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';

const BUTTON_CLASS =
  'flex items-center gap-1 px-3 py-1.5 border border-border rounded-lg text-xs font-medium hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

interface TablePaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  previousLabel: string;
  nextLabel: string;
  /** Summary shown on the left. Wrap key figures in `PaginationValue`. */
  children: ReactNode;
  className?: string;
}

export function PaginationValue({ children }: { children: ReactNode }) {
  return <span className="text-foreground font-bold">{children}</span>;
}

export function TablePagination({
  page,
  totalPages,
  onPageChange,
  previousLabel,
  nextLabel,
  children,
  className,
}: TablePaginationProps) {
  return (
    <div
      className={cn(
        'px-6 py-4 border-t border-border flex items-center justify-between',
        className,
      )}
    >
      <p className="text-xs text-muted-foreground font-medium">{children}</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={cn(BUTTON_CLASS, 'text-muted-foreground')}
        >
          <CaretLeftIcon size={12} />
          {previousLabel}
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={cn(BUTTON_CLASS, 'text-foreground')}
        >
          {nextLabel}
          <CaretRightIcon size={12} />
        </button>
      </div>
    </div>
  );
}
