'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Panel } from '@/components/core/Panel';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { cashApi, type CashShift } from '@/features/cash/api/cash';
import { ShiftSlip } from '@/features/cash/components/ShiftDialogs';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { useAuthStore } from '@/lib/store/authStore';

const CLOSED_SHOWN = 3;

/** Who has the drawer, and the last money that went from hand to hand. */
export function Shifts() {
  const t = useTranslations('overview.shifts');
  const tShift = useTranslations('cashier.shift');
  const format = useFormat();
  const userId = useAuthStore((state) => state.user?.id);
  const board = useBoard(() => cashApi.shifts());
  const [open, setOpen] = useState<CashShift | null>(null);
  const isMine = (shift: CashShift) => shift.status === 'CLOSED' && shift.receiverId === userId;

  /** Money that still waits for this person stays, however old it is. */
  const shown = (shifts: CashShift[]) => {
    const closed = shifts.filter(({ status }) => status !== 'OPEN');
    const last = closed.slice(0, CLOSED_SHOWN);
    return [
      ...shifts.filter(({ status }) => status === 'OPEN'),
      ...closed.filter((shift) => last.includes(shift) || isMine(shift)),
    ];
  };

  const line = (shift: CashShift) => {
    if (!shift.closedAt) return t('since', { time: format.time(shift.openedAt) });
    return `${t('range', { from: format.time(shift.openedAt), to: format.time(shift.closedAt) })}, ${format.dayMonth(shift.closedAt)}`;
  };
  const difference = (shift: CashShift) =>
    (shift.countedCash ?? 0) -
    (shift.expectedCash ?? 0) +
    (shift.countedTransfer ?? 0) -
    (shift.expectedTransfer ?? 0) +
    (shift.countedCard ?? 0) -
    (shift.expectedCard ?? 0);

  return (
    <Panel title={t('title')}>
      <DataState
        {...board}
        onRetry={board.reload}
        empty={<p className="text-muted-foreground">{t('none')}</p>}
      >
        {(shifts) => (
          <ul className="divide-y divide-border">
            {shown(shifts).map((shift) => {
              const gap = difference(shift);
              return (
                <li
                  key={shift.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1 basis-44">
                    <p className="font-semibold">{shift.cashier}</p>
                    <p className="text-sm text-muted-foreground">{line(shift)}</p>
                    {shift.closedAt && (
                      <p className={gap ? 'text-sm text-destructive' : 'text-sm text-done'}>
                        {gap
                          ? [
                              tShift(gap > 0 ? 'over' : 'under', {
                                amount: format.money(Math.abs(gap)),
                              }),
                              shift.differenceReason,
                            ]
                              .filter(Boolean)
                              .join('. ')
                          : tShift('matches')}
                      </p>
                    )}
                  </div>
                  {isMine(shift) ? (
                    <Button size="sm" onClick={() => setOpen(shift)}>
                      {t('check')}
                    </Button>
                  ) : (
                    <StatusBadge kind="shift" status={shift.status} />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </DataState>
      {open && (
        <ShiftSlip
          shift={open}
          mayReceive
          onClose={() => setOpen(null)}
          onDone={() => {
            setOpen(null);
            void board.reload();
          }}
        />
      )}
    </Panel>
  );
}
