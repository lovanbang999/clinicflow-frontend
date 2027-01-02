'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Panel } from '@/components/core/Panel';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { leavesApi, type Leave } from '@/features/appointments/api/leaves';
import { visitsApi, type WaitingDiscount } from '@/features/visits/api/visits';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';

type Refusal = { kind: 'discount'; discount: WaitingDiscount } | { kind: 'leave'; leave: Leave };

const REASON_MIN = 3;

function Request({
  title,
  lines,
  children,
}: {
  title: string;
  lines: (string | null | false)[];
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-semibold">{title}</p>
        {lines.filter(Boolean).map((line, index) => (
          <p key={index} className="text-sm wrap-break-word text-muted-foreground">
            {line}
          </p>
        ))}
      </div>
      <div className="flex gap-2">{children}</div>
    </li>
  );
}

/** Discounts above the cashier's limit and time off, which only the owner can say yes to. */
export function Approvals({ onChange }: { onChange: () => void }) {
  const t = useTranslations('overview.approve');
  const tDiscount = useTranslations('cashier.approvals');
  const tReason = useTranslations('care.discountReasons');
  const tCare = useTranslations('care');
  const tRota = useTranslations('rota');
  const format = useFormat();
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [reason, setReason] = useState('');
  const board = useBoard(async () => {
    const [discounts, leaves] = await Promise.all([visitsApi.waitingDiscounts(), leavesApi.list()]);
    return { discounts, leaves: leaves.filter(({ status }) => status === 'PENDING') };
  });

  const finish = () => {
    setRefusal(null);
    void board.reload();
    onChange();
  };
  const refuse = (next: Refusal) => {
    setReason('');
    setRefusal(next);
  };
  const nameOf = (leave: Leave) => (leave.doctorId ? doctorName(leave.doctorName) : t('clinic'));
  const period = ({ fromDate, toDate, part }: Leave) =>
    [
      fromDate === toDate
        ? format.date(fromDate)
        : tRota('week', { from: format.date(fromDate), to: format.date(toDate) }),
      tRota(`part.${part ?? 'ALL'}`),
    ].join(', ');

  return (
    <Panel title={t('title')}>
      <DataState
        {...board}
        onRetry={board.reload}
        isEmpty={({ discounts, leaves }) => !discounts.length && !leaves.length}
        empty={<p className="text-muted-foreground">{t('none')}</p>}
      >
        {({ discounts, leaves }) => (
          <ul className="divide-y divide-border">
            {discounts.map((discount) => (
              <Request
                key={discount.id}
                title={t('discountOff', { code: discount.visitCode, percent: discount.percent })}
                lines={[
                  tDiscount('off', {
                    percent: discount.percent,
                    before: format.money(discount.total),
                    after: format.money(discount.total * (1 - discount.percent / 100)),
                  }),
                  [tReason(discount.reason), discount.note].filter(Boolean).join('. '),
                  tDiscount('from', {
                    name: discount.requestedBy,
                    time: format.time(discount.createdAt),
                  }),
                ]}
              >
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => refuse({ kind: 'discount', discount })}
                >
                  {tDiscount('refuse')}
                </Button>
                <Button
                  size="sm"
                  disabled={isBusy}
                  onClick={() =>
                    run(() => visitsApi.decideDiscount(discount.id, true), {
                      done: tDiscount('approved'),
                      then: finish,
                    })
                  }
                >
                  {tDiscount('approve')}
                </Button>
              </Request>
            ))}
            {leaves.map((leave) => (
              <Request
                key={leave.id}
                title={t('leave', { name: nameOf(leave) })}
                lines={[
                  period(leave),
                  leave.reason,
                  !!leave.affected && t('moves', { count: leave.affected }),
                ]}
              >
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => refuse({ kind: 'leave', leave })}
                >
                  {tRota('refuse')}
                </Button>
                <Button
                  size="sm"
                  disabled={isBusy}
                  onClick={() =>
                    run(() => leavesApi.approve(leave.id), {
                      done: tRota('approved'),
                      then: finish,
                    })
                  }
                >
                  {tRota('approve')}
                </Button>
              </Request>
            ))}
          </ul>
        )}
      </DataState>

      {refusal?.kind === 'discount' && (
        <FormDialog
          isOpen
          onOpenChange={() => setRefusal(null)}
          title={t('refuseTitle')}
          description={t('refuseText', { amount: format.money(refusal.discount.total) })}
          submitLabel={tDiscount('refuse')}
          isDestructive
          isBusy={isBusy}
          onSubmit={() =>
            run(() => visitsApi.decideDiscount(refusal.discount.id, false), {
              done: tDiscount('refused'),
              then: finish,
            })
          }
        />
      )}
      {refusal?.kind === 'leave' && (
        <FormDialog
          isOpen
          onOpenChange={() => setRefusal(null)}
          title={tRota('refuseTitle')}
          description={`${nameOf(refusal.leave)}, ${period(refusal.leave)}`}
          submitLabel={tRota('refuse')}
          isDestructive
          isBusy={isBusy}
          blocked={reason.trim().length < REASON_MIN && tCare('tooShort', { min: REASON_MIN })}
          onSubmit={() =>
            run(() => leavesApi.refuse(refusal.leave.id, reason.trim()), {
              done: tRota('refused'),
              then: finish,
            })
          }
        >
          <TextField
            label={tRota('refuseReason')}
            value={reason}
            onValueChange={setReason}
            maxLength={500}
            autoFocus
          />
        </FormDialog>
      )}
    </Panel>
  );
}
