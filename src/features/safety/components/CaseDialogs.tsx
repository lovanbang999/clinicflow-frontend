'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { Facts } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAction } from '@/hooks/useAction';
import { useFormat } from '@/hooks/useFormat';
import { safetyApi, type DiseaseReport } from '../api/safety';
import { DiseaseFacts } from './ReportDiseaseDialog';

export type CaseStep = 'caseCode' | 'correct' | 'withdraw';

const STEPS = {
  caseCode: { save: safetyApi.caseCode, field: 'code', min: 3, max: 100 },
  correct: { save: safetyApi.correctDisease, field: 'what', min: 5, max: 500 },
  withdraw: { save: safetyApi.withdrawDisease, field: 'what', min: 5, max: 500 },
} as const;

/** The steps that only need one line of text. */
export function CaseTextDialog({
  step,
  report,
  onClose,
  onDone,
}: {
  step: CaseStep;
  report: DiseaseReport;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('diseases');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [text, setText] = useState('');
  const { save, min, max } = STEPS[step];
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t(`${step}.title`)}
      description={
        <>
          <b className="font-semibold text-foreground">
            {report.visit.patientProfile.fullName}, {report.name}.
          </b>{' '}
          {t(`${step}.text`)}
        </>
      }
      submitLabel={step === 'withdraw' ? t('withdraw.action') : t(`${step}.save`)}
      isDestructive={step === 'withdraw'}
      isBusy={isBusy}
      blocked={
        text.trim().length < min &&
        (step === 'caseCode' ? t('caseCode.short') : tCare('tooShort', { min }))
      }
      onSubmit={() =>
        run(() => save(report.id, text.trim()), { done: t(`${step}.saved`), then: onDone })
      }
    >
      <TextField
        label={step === 'caseCode' ? t('caseCode.code') : t(`${step}.what`)}
        value={text}
        onValueChange={setText}
        maxLength={max}
        autoFocus
      />
    </FormDialog>
  );
}

/** Everything that was said and done about one case. */
export function SeeCaseDialog({ report, onClose }: { report: DiseaseReport; onClose: () => void }) {
  const t = useTranslations('diseases');
  const format = useFormat();
  const signed = (at: string | null, by: string | null) =>
    at && [format.dateTime(at), by].filter(Boolean).join(', ');
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent aria-describedby={undefined} className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{report.name}</DialogTitle>
        </DialogHeader>
        <DiseaseFacts report={report} />
        <Facts
          className="border-t border-border pt-4"
          facts={[
            [t('facts.found'), format.dateTime(report.detectedAt)],
            [t('facts.onset'), report.onsetOn && format.date(report.onsetOn)],
            [t('facts.certainty'), report.certainty && t(`certainty.${report.certainty}`)],
            [t('facts.exposure'), report.exposure],
            [
              t('facts.reported'),
              report.reportedAt && (
                <>
                  <p>{format.dateTime(report.reportedAt)}</p>
                  <p className="text-sm text-muted-foreground">
                    {[
                      report.reportedHow && t(`how.${report.reportedHow}`),
                      t('facts.reportedLine', {
                        to: report.receivedBy ?? '',
                        by: report.reportedBy ?? '',
                      }),
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </>
              ),
            ],
            [
              t('facts.system'),
              report.caseCode && (
                <>
                  <p>{report.caseCode}</p>
                  <p className="text-sm text-muted-foreground">
                    {signed(report.caseCodeAt, report.caseCodeBy)}
                  </p>
                </>
              ),
            ],
            [
              t('facts.correction'),
              report.correction && (
                <>
                  <p>{report.correction}</p>
                  <p className="text-sm text-muted-foreground">
                    {signed(report.correctedAt, report.correctedBy)}
                  </p>
                </>
              ),
            ],
            [
              t('facts.withdrawn'),
              report.withdrawnReason && (
                <>
                  <p>{report.withdrawnReason}</p>
                  <p className="text-sm text-muted-foreground">
                    {signed(report.withdrawnAt, report.withdrawnBy)}
                  </p>
                </>
              ),
            ],
          ]}
        />
      </DialogContent>
    </Dialog>
  );
}
