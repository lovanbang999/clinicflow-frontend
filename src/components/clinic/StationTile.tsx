'use client';

import { useTranslations } from 'next-intl';
import {
  FlaskIcon,
  HeartbeatIcon,
  IdentificationCardIcon,
  PillIcon,
  StethoscopeIcon,
  WalletIcon,
  type Icon as Glyph,
} from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { Icon } from '@/components/core/Icon';
import type { AppMessages } from '@/i18n/messages';
import { cn } from '@/lib/utils';

export type Station = keyof AppMessages['domain']['station'];

const STATIONS: Record<Station, { icon: Glyph; colour: string }> = {
  RECEPTION: { icon: IdentificationCardIcon, colour: 'bg-station-none' },
  CASHIER: { icon: WalletIcon, colour: 'bg-station-pay' },
  VITALS: { icon: HeartbeatIcon, colour: 'bg-station-vitals' },
  DOCTOR: { icon: StethoscopeIcon, colour: 'bg-station-doctor' },
  LAB: { icon: FlaskIcon, colour: 'bg-station-lab' },
  PHARMACY: { icon: PillIcon, colour: 'bg-station-pharmacy' },
};

interface StationTileProps extends React.ComponentProps<'div'> {
  station: Station;
  /** How many people are here now. */
  count: number;
  hint?: string;
  /** Somebody has waited too long. */
  isLate?: boolean;
}

/** One stop of the visit and how busy it is. Station colours exist only in this icon. */
export function StationTile({
  station,
  count,
  hint,
  isLate,
  className,
  ...props
}: StationTileProps) {
  const t = useTranslations('domain.station');
  const { icon, colour } = STATIONS[station];

  return (
    <Surface
      padding="none"
      className={cn(
        'grid min-w-44 grid-cols-[auto_1fr] content-start items-center px-[18px] py-4',
        className,
      )}
      {...props}
    >
      <span className={cn('grid size-9 place-items-center rounded-lg text-white', colour)}>
        <Icon icon={icon} active size={20} />
      </span>
      <span
        className={cn(
          'justify-self-end text-[32px] font-bold leading-[1.15] tracking-[-0.04em]',
          count === 0 && 'text-muted-foreground',
        )}
      >
        {count}
      </span>
      <span className="col-span-2 mt-2.5 font-semibold">{t(station)}</span>
      {hint && (
        <span
          className={cn(
            'col-span-2 text-xs',
            isLate ? 'font-semibold text-destructive' : 'text-muted-foreground',
          )}
        >
          {hint}
        </span>
      )}
    </Surface>
  );
}
