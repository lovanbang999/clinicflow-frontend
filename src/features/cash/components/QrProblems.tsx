'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { Notice } from '@/components/core/Notice';
import { Button } from '@/components/core/Button';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { cashApi, type QrProblem } from '../api/cash';

const MIN_NOTE = 5;

/** Money on the bank account without a receipt. Stays here until somebody says what was done with it. */
export function QrProblems({
  problems,
  onDone,
}: {
  problems: readonly QrProblem[];
  onDone: () => void;
}) {
  const t = useTranslations('cashier.qr');
  const tCare = useTranslations('care');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [open, setOpen] = useState<QrProblem | null>(null);
  const [note, setNote] = useState('');

  return (
    <>
      {problems.map((payment) => (
        <Notice
          key={payment.id}
          tone="danger"
          title={t('came', {
            amount: format.money(payment.receivedAmount ?? 0),
            name: payment.visit?.patientProfile.fullName ?? '',
          })}
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setNote('');
                setOpen(payment);
              }}
            >
              {t('settle')}
            </Button>
          }
        >
          {t(`problems.${payment.problem ?? 'NOTHING_DUE'}`)}{' '}
          {t('details', { code: payment.visit?.code ?? '', bankRef: payment.bankRef ?? '' })}
        </Notice>
      ))}
      {open && (
        <FormDialog
          isOpen
          onOpenChange={(isOpen) => !isOpen && setOpen(null)}
          title={t('settleTitle', { amount: format.money(open.receivedAmount ?? 0) })}
          description={t('settleText')}
          submitLabel={t('settle')}
          isBusy={isBusy}
          blocked={note.trim().length < MIN_NOTE && tCare('tooShort', { min: MIN_NOTE })}
          onSubmit={() =>
            run(() => cashApi.settleQr(open.id, note.trim()), {
              done: t('settled'),
              then: () => {
                setOpen(null);
                onDone();
              },
            })
          }
        >
          <TextField
            label={t('note')}
            hint={t('noteHint')}
            rows={3}
            value={note}
            onValueChange={setNote}
            maxLength={500}
          />
        </FormDialog>
      )}
    </>
  );
}
