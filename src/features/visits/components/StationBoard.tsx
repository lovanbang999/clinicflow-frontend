'use client';

import { useTranslations } from 'next-intl';
import { StationTile, type Station } from '@/components/clinic/StationTile';
import { WAIT_LATE_MINUTES } from '@/components/clinic/WaitTime';
import { minutesSince, useNow } from '@/hooks/useNow';
import type { BoardVisit } from '@/types';
import { stationOf } from '../utils/visit-step';

const STATIONS: Station[] = ['CASHIER', 'VITALS', 'DOCTOR', 'LAB', 'PHARMACY'];

/** How many people are at each stop, and the longest wait there. */
export function StationBoard({ visits }: { visits: readonly BoardVisit[] }) {
  const t = useTranslations('reception');
  const now = useNow();

  return (
    <div
      role="group"
      aria-label={t('stations')}
      className="no-scrollbar -m-1 grid auto-cols-[minmax(11rem,1fr)] grid-flow-col gap-3 overflow-x-auto p-1"
    >
      {STATIONS.map((station) => {
        const here = visits.filter((visit) => stationOf(visit) === station);
        const longest = Math.max(0, ...here.map((visit) => minutesSince(visit.stationSince, now)));
        return (
          <StationTile
            key={station}
            station={station}
            count={here.length}
            hint={here.length ? t('longest', { count: longest }) : t('empty')}
            isLate={longest > WAIT_LATE_MINUTES}
          />
        );
      })}
    </div>
  );
}
