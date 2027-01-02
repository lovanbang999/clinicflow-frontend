import type { ReactNode } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { cn } from '@/lib/utils';
import { Button } from './Button';
import { Icon } from './Icon';

interface PaginationProps {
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
  return <span className="font-semibold text-foreground">{children}</span>;
}

/** Below a list that comes in pages. */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  previousLabel,
  nextLabel,
  children,
  className,
}: PaginationProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3.5',
        className,
      )}
    >
      <p className="text-sm text-muted-foreground">{children}</p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <Icon icon={CaretLeftIcon} size={14} />
          {previousLabel}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          {nextLabel}
          <Icon icon={CaretRightIcon} size={14} />
        </Button>
      </div>
    </div>
  );
}
