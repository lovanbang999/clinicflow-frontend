'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { MoneyField, SelectField, TextField } from '@/components/core/fields';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Input } from '@/components/core/Input';
import { MoneyInput } from '@/components/core/MoneyInput';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { printElement } from '@/lib/utils/print-html';
import type { StaffMember } from '@/types';
import { cashApi, NOTES, type CashShift, type CurrentShift } from '../api/cash';

export function OpenShiftDialog({
  expected,
  onClose,
  onDone,
}: {
  expected: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('cashier.shift');
  const tCare = useTranslations('care');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [form, set] = useForm({ opening: null as number | null, note: '' });
  const differs = form.opening !== null && form.opening !== expected;

  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('openTitle')}
      description={t('openText', { amount: format.money(expected) })}
      submitLabel={t('open')}
      isBusy={isBusy}
      blocked={
        form.opening === null
          ? t('enterCash')
          : differs && form.note.trim().length < 3 && tCare('tooShort', { min: 3 })
      }
      onSubmit={() =>
        run(
          () =>
            cashApi.open({ openingCash: form.opening ?? 0, note: form.note.trim() || undefined }),
          {
            done: t('opened'),
            then: () => {
              onClose();
              onDone();
            },
          },
        )
      }
    >
      <MoneyField
        label={t('opening')}
        value={form.opening}
        onValueChange={(opening) => set({ opening })}
      />
      {differs && (
        <TextField
          label={t('openingNote')}
          value={form.note}
          onValueChange={(note) => set({ note })}
          maxLength={500}
        />
      )}
    </FormDialog>
  );
}

function Difference({ expected, counted }: { expected: number; counted: number | null }) {
  const t = useTranslations('cashier.shift');
  const format = useFormat();
  if (counted === null) return <span className="text-muted-foreground">{t('notEntered')}</span>;
  const difference = counted - expected;
  if (difference === 0) return <span className="font-medium text-done">{t('matches')}</span>;
  return (
    <span className="font-medium text-destructive">
      {t(difference > 0 ? 'over' : 'under', { amount: format.money(Math.abs(difference)) })}
    </span>
  );
}

interface CompareRow {
  method: 'CASH' | 'BANK_TRANSFER' | 'CARD';
  expected: number;
  counted: number | null;
  /** Instead of the number, while it is being entered. */
  input?: React.ReactNode;
}

const HINTS = { CASH: 'withOpening', BANK_TRANSFER: 'bank', CARD: 'terminal' } as const;

/** What the receipts say next to what was counted. */
function CompareTable({ rows }: { rows: readonly CompareRow[] }) {
  const t = useTranslations('cashier.shift');
  const tMethod = useTranslations('domain.payment');
  const format = useFormat();
  return (
    <div className="grid gap-3">
      {rows.map(({ method, expected, counted, input }) => (
        <div
          key={method}
          className="grid grid-cols-2 items-center gap-x-4 gap-y-1 rounded-2xl bg-muted px-4 [--field:var(--card)] py-3 sm:grid-cols-[1.3fr_1fr_1fr_1fr]"
        >
          <p className="font-semibold max-sm:col-span-2">
            {tMethod(method)}
            <span className="block text-sm font-normal text-muted-foreground">
              {t(HINTS[method])}
            </span>
          </p>
          <p>
            <span className="block text-sm text-muted-foreground">{t('expected')}</span>
            {format.money(expected)}
          </p>
          <div>
            <span className="block text-sm text-muted-foreground">{t('counted')}</span>
            {input ?? <b>{format.money(counted ?? 0)}</b>}
          </div>
          <p className="max-sm:col-span-2">
            <span className="block text-sm text-muted-foreground">{t('difference')}</span>
            <Difference expected={expected} counted={counted} />
          </p>
        </div>
      ))}
    </div>
  );
}

interface CloseShiftDialogProps {
  current: Extract<CurrentShift, { shift: CashShift }>;
  /** People who have not paid yet. */
  waiting: number;
  onClose: () => void;
  onDone: (shift: CashShift) => void;
}

export function CloseShiftDialog({ current, waiting, onClose, onDone }: CloseShiftDialogProps) {
  const t = useTranslations('cashier.shift');
  const tSide = useTranslations('cashier.side');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const { data: receivers } = useApiData<StaffMember[]>(cashApi.receivers, [], []);
  const [counts, setCounts] = useForm<Record<string, string>>({});
  const [form, set] = useForm({
    transfer: null as number | null,
    card: null as number | null,
    left: current.shift.openingCash as number | null,
    receiverId: '',
    reason: '',
  });
  const hasCounted = Object.values(counts).some((count) => count !== '');
  const cash = NOTES.reduce((sum, note) => sum + note * Number(counts[note] || 0), 0);
  const { totals, expectedCash } = current;
  const differs =
    cash !== expectedCash || form.transfer !== totals.transfer || form.card !== totals.card;
  const left = form.left ?? 0;

  const blocked = () => {
    if (!hasCounted) return t('countFirst');
    if (form.transfer === null || form.card === null) return t('enterBoth');
    if (left > cash) return t('tooMuchLeft');
    if (!form.receiverId) return t('chooseReceiver');
    return differs && form.reason.trim().length < 5 && t('difNeeded');
  };

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('close')}
      description={`${tSide('opened', { time: format.time(current.shift.openedAt), amount: format.money(current.shift.openingCash) })}. ${t('closeText')}`}
      submitLabel={t('close')}
      isBusy={isBusy}
      blocked={blocked()}
      onSubmit={() =>
        run(
          () =>
            cashApi.close({
              denominations: Object.fromEntries(
                NOTES.map((note) => [note, Number(counts[note] || 0)]),
              ),
              countedTransfer: form.transfer ?? 0,
              countedCard: form.card ?? 0,
              differenceReason: form.reason.trim() || undefined,
              leftInDrawer: left,
              receiverId: form.receiverId,
            }),
          { done: t('closed'), then: onDone },
        )
      }
    >
      <div className="grid grid-cols-3 gap-3">
        {NOTES.map((note) => (
          <label key={note} className="grid gap-1 text-sm text-muted-foreground">
            {format.number(note)}
            <Input
              inputMode="numeric"
              autoComplete="off"
              aria-label={t('notes', { value: format.number(note) })}
              value={counts[note] ?? ''}
              onChange={(event) =>
                setCounts({ [note]: event.target.value.replace(/\D/g, '').slice(0, 5) })
              }
            />
          </label>
        ))}
      </div>
      <CompareTable
        rows={[
          { method: 'CASH', expected: expectedCash, counted: hasCounted ? cash : null },
          {
            method: 'BANK_TRANSFER',
            expected: totals.transfer,
            counted: form.transfer,
            input: (
              <MoneyInput
                aria-label={t('counted')}
                value={form.transfer}
                onValueChange={(transfer) => set({ transfer })}
              />
            ),
          },
          {
            method: 'CARD',
            expected: totals.card,
            counted: form.card,
            input: (
              <MoneyInput
                aria-label={t('counted')}
                value={form.card}
                onValueChange={(card) => set({ card })}
              />
            ),
          },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <MoneyField
          label={t('leave')}
          value={form.left}
          onValueChange={(next) => set({ left: next })}
        />
        <SelectField
          label={t('receiver')}
          value={form.receiverId}
          onValueChange={(receiverId) => set({ receiverId })}
          options={receivers.map(({ id, fullName }) => ({ value: id, label: fullName }))}
        />
      </div>
      {hasCounted && differs && (
        <TextField
          label={t('difReason')}
          value={form.reason}
          onValueChange={(reason) => set({ reason })}
          maxLength={500}
        />
      )}
      {waiting > 0 && <Notice tone="warn" title={t('stillWaiting', { count: waiting })} />}
    </FormDialog>
  );
}

interface ShiftSlipProps {
  shift: CashShift;
  /** This person has to say that the money arrived. */
  mayReceive: boolean;
  onClose: () => void;
  onDone: () => void;
}

/** The report of a closed shift, to sign on paper. */
export function ShiftSlip({ shift, mayReceive, onClose, onDone }: ShiftSlipProps) {
  const t = useTranslations('cashier.shift');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const slip = useRef<HTMLDivElement>(null);
  const cash = shift.countedCash ?? 0;
  const left = shift.leftInDrawer ?? 0;

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('slip', { number: shift.number })}
      submitLabel={mayReceive ? t('received') : t('printSlip')}
      isBusy={isBusy}
      onSubmit={() =>
        mayReceive
          ? run(() => cashApi.receive(shift.id), {
              done: t('receivedDone'),
              then: () => {
                onClose();
                onDone();
              },
            })
          : slip.current && printElement(slip.current)
      }
    >
      <div ref={slip} className="grid gap-4">
        <Facts
          facts={[
            [t('cashier'), shift.cashier],
            [
              t('time'),
              shift.closedAt &&
                t('range', {
                  from: format.time(shift.openedAt),
                  to: format.dateTime(shift.closedAt),
                }),
            ],
            [t('opening'), format.money(shift.openingCash)],
            [t('openingNote'), shift.openingNote],
          ]}
        />
        <CompareTable
          rows={[
            { method: 'CASH', expected: shift.expectedCash ?? 0, counted: shift.countedCash },
            {
              method: 'BANK_TRANSFER',
              expected: shift.expectedTransfer ?? 0,
              counted: shift.countedTransfer,
            },
            { method: 'CARD', expected: shift.expectedCard ?? 0, counted: shift.countedCard },
          ]}
        />
        <Facts
          facts={[
            [t('difReason'), shift.differenceReason],
            [t('left'), format.money(left)],
            [
              t('handedTo'),
              shift.receiver
                ? t('amountTo', { amount: format.money(cash - left), name: shift.receiver })
                : format.money(cash - left),
            ],
          ]}
        />
      </div>
    </FormDialog>
  );
}
