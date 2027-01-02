'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Numbers and buttons go to the right. */
  align?: 'right';
  /** Buttons: never cut off, and the heading is only read out. */
  isAction?: boolean;
  className?: string;
}

interface ListTableProps<T extends { id: string }> {
  /** What the list is, for screen readers. */
  label: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  selectedId?: string | null;
  onSelect?: (row: T) => void;
}

/** A table where there is room. On a phone or beside a panel every row is a small card with the same content. */
export function ListTable<T extends { id: string }>({
  label,
  columns,
  rows,
  selectedId,
  onSelect,
}: ListTableProps<T>) {
  return (
    <div className="@container">
      <Table aria-label={label} className="@max-2xl:block">
        <TableHeader className="@max-2xl:sr-only">
          <TableRow className="hover:bg-transparent">
            {columns.map(({ key, header, align, isAction }) => (
              <TableHead key={key} className={cn(align === 'right' && 'text-right')}>
                {isAction ? <span className="sr-only">{header}</span> : header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody className="@max-2xl:block">
          {rows.map((row) => (
            <TableRow
              key={row.id}
              data-state={row.id === selectedId ? 'selected' : undefined}
              onClick={
                onSelect &&
                ((event) => {
                  // Buttons and menus inside the row have their own work
                  const target = event.target as HTMLElement;
                  if (
                    event.currentTarget.contains(target) &&
                    !target.closest('button, a, [role=menuitem]')
                  )
                    onSelect(row);
                })
              }
              tabIndex={onSelect ? 0 : undefined}
              onKeyDown={
                onSelect &&
                ((event) => {
                  if (event.key === 'Enter' && event.target === event.currentTarget) onSelect(row);
                })
              }
              className={cn(
                '@max-2xl:flex @max-2xl:flex-wrap @max-2xl:items-center @max-2xl:gap-x-3 @max-2xl:gap-y-1.5 @max-2xl:px-4 @max-2xl:py-3.5',
                onSelect && 'focus-ring cursor-pointer -outline-offset-2!',
              )}
            >
              {columns.map(({ key, cell, align, isAction, className }) => (
                <TableCell
                  key={key}
                  className={cn(
                    '@max-2xl:p-0! @max-2xl:empty:hidden',
                    align === 'right' && '@2xl:text-right',
                    isAction && 'whitespace-nowrap @max-2xl:ml-auto',
                    className,
                  )}
                >
                  {cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
