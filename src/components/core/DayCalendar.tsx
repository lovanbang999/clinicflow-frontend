'use client';

import { cn } from '@/lib/utils';
import { PlainButton } from './PlainButton';

const PX_PER_MINUTE = 1.7;
/** Two lines of text need this much, however short the appointment. */
const ENTRY_HEIGHT = 48;

const TONES = {
  default: 'bg-live-soft text-live',
  warn: 'bg-warn-soft text-warn',
  /** Over, or not coming any more. */
  quiet: 'bg-fill text-muted-ink',
};

export interface CalendarColumn {
  id: string;
  title: string;
  subtitle?: string;
  /** Hours in which nothing can be booked, in minutes since midnight. */
  closed: readonly { from: number; to: number; label: string }[];
}

export interface CalendarEntry {
  id: string;
  columnId: string;
  /** Minutes since midnight. */
  start: number;
  title: string;
  note?: string;
  tone?: keyof typeof TONES;
}

interface DayCalendarProps {
  label: string;
  columns: readonly CalendarColumn[];
  entries: readonly CalendarEntry[];
  /** The first and the last hour shown, in minutes since midnight. */
  dayStart: number;
  dayEnd: number;
  /** Draws a line at this minute. Null on another day. */
  now?: number | null;
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

/** One day, with the hours down the side and a column for each person or room. */
export function DayCalendar({
  label,
  columns,
  entries,
  dayStart,
  dayEnd,
  now = null,
  selectedId,
  onSelect,
}: DayCalendarProps) {
  const top = (minutes: number) => (minutes - dayStart) * PX_PER_MINUTE;
  const hours = Array.from(
    { length: (dayEnd - dayStart) / 60 },
    (_, index) => dayStart / 60 + index,
  );

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="focus-ring max-h-[calc(100dvh-190px)] overflow-auto -outline-offset-2!"
    >
      <div
        className="grid min-w-fit"
        style={{ gridTemplateColumns: `64px repeat(${columns.length}, minmax(180px, 1fr))` }}
      >
        <div className="sticky top-0 left-0 z-3 bg-card" />
        {columns.map(({ id, title, subtitle }) => (
          <div key={id} className="sticky top-0 z-2 border-b border-border bg-card px-3 py-3">
            <h2 className="truncate font-semibold">{title}</h2>
            <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
          </div>
        ))}
        <div className="sticky left-0 z-1 bg-card" style={{ height: top(dayEnd) }}>
          {hours.map((hour) => (
            <span
              key={hour}
              style={{ top: top(hour * 60) }}
              className="absolute right-2.5 text-xs text-muted-foreground"
            >
              {String(hour).padStart(2, '0')}:00
            </span>
          ))}
        </div>
        {columns.map((column) => (
          <div key={column.id} className="relative border-l border-border">
            {hours.map((hour) => (
              <span
                key={hour}
                aria-hidden
                style={{ top: top(hour * 60) }}
                className="absolute inset-x-0 border-t border-border"
              />
            ))}
            {column.closed.map(({ from, to, label: why }) => (
              <span
                key={from}
                style={{ top: top(from), height: (to - from) * PX_PER_MINUTE }}
                className="absolute inset-x-0 bg-muted px-3 py-2 text-xs text-muted-foreground"
              >
                {why}
              </span>
            ))}
            {now !== null && now > dayStart && now < dayEnd && (
              <span
                style={{ top: top(now) }}
                className="pointer-events-none absolute inset-x-0 z-1 border-t-2 border-destructive"
              />
            )}
            {entries
              .filter(({ columnId }) => columnId === column.id)
              .map(({ id, start, title, note, tone = 'default' }) => (
                <PlainButton
                  key={id}
                  aria-pressed={id === selectedId}
                  onClick={() => onSelect(id)}
                  style={{ top: top(start) + 1, height: ENTRY_HEIGHT }}
                  className={cn(
                    'absolute inset-x-1.5 overflow-hidden rounded-xl px-2.5 py-1 text-sm',
                    TONES[tone],
                    id === selectedId && 'outline-2 outline-ring',
                  )}
                >
                  <span className="block truncate font-semibold">{title}</span>
                  <span className="block truncate">{note}</span>
                </PlainButton>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
