'use client';

import { CaretRightIcon, type Icon as Glyph } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Icon } from '@/components/core/Icon';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/** Day over month, so a list of dates can be scanned. */
export function DateTile({ date }: { date: string }) {
  const format = useFormat();
  const day = format.dayMonth(date);
  // "28/12" or "28 Dec"
  const [number, month] = day.split(/[/ ]/);
  return (
    <span className="grid size-12 shrink-0 place-content-center rounded-xl bg-soft text-center text-primary">
      <span className="sr-only">{format.date(date)}</span>
      <span aria-hidden className="text-[17px] font-bold leading-5">
        {number}
      </span>
      <span aria-hidden className="text-xs font-medium leading-4">
        {month}
      </span>
    </span>
  );
}

export const Rows = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <Surface
    as="ul"
    padding="none"
    className={cn('divide-y divide-border overflow-hidden', className)}
  >
    {children}
  </Surface>
);

interface RowProps {
  title: React.ReactNode;
  detail?: React.ReactNode;
  date?: string;
  icon?: Glyph;
  /** The whole row opens it. */
  href?: string;
  /** Badges, an amount or a button. */
  end?: React.ReactNode;
}

export function Row({ title, detail, date, icon, href, end }: RowProps) {
  const inside = (
    <>
      {date && <DateTile date={date} />}
      {icon && (
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-soft text-primary">
          <Icon icon={icon} active />
        </span>
      )}
      <span className="min-w-0 flex-1 basis-40">
        <span className="block font-semibold wrap-break-word">{title}</span>
        {detail && <span className="block text-sm text-muted-foreground">{detail}</span>}
      </span>
      {end && <span className="flex flex-wrap items-center gap-1.5">{end}</span>}
    </>
  );
  const look = 'flex flex-wrap items-center gap-x-3.5 gap-y-2 px-4 py-3.5';
  return (
    <li>
      {href ? (
        <Link
          href={href}
          className="flex items-center pr-4 transition-colors outline-none hover:bg-surface focus-visible:bg-selected focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
        >
          <span className={cn(look, 'min-w-0 flex-1')}>{inside}</span>
          <Icon icon={CaretRightIcon} size={18} className="text-icon" />
        </Link>
      ) : (
        <div className={look}>{inside}</div>
      )}
    </li>
  );
}
