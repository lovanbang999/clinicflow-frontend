'use client';

import { useId } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ChoiceTile } from './ChoiceTile';

const NOON = '12:00';

interface TimeSlotsProps {
  /** The times that can be chosen, as `HH:mm`. */
  times: readonly string[];
  value: string;
  onValueChange: (time: string) => void;
  isLoading?: boolean;
  labels: { morning: string; afternoon: string };
  /** Said when there is no time left. */
  empty?: React.ReactNode;
  /** Of the radio group, when a form reads it. */
  name?: string;
}

/** The free times of a day, morning and afternoon apart. */
export function TimeSlots({
  times,
  value,
  onValueChange,
  isLoading,
  labels,
  empty,
  name,
}: TimeSlotsProps) {
  const ownName = useId();
  if (isLoading) return <Skeleton className="h-24 rounded-2xl" />;
  if (!times.length) return empty ? <p className="text-muted-foreground">{empty}</p> : null;
  const parts = [
    { key: 'morning' as const, slots: times.filter((time) => time < NOON) },
    { key: 'afternoon' as const, slots: times.filter((time) => time >= NOON) },
  ].filter(({ slots }) => slots.length > 0);
  return (
    <div className="grid gap-3">
      {parts.map(({ key, slots }) => (
        <div key={key}>
          <p className="mb-2 text-sm text-muted-foreground">{labels[key]}</p>
          <div className="flex flex-wrap gap-2">
            {slots.map((time) => (
              <ChoiceTile
                key={time}
                look="time"
                name={name ?? ownName}
                value={time}
                checked={time === value}
                onChange={() => onValueChange(time)}
              >
                {time}
              </ChoiceTile>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
