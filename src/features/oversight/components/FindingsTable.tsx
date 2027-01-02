'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/core/fields';
import { FormDialog } from '@/components/core/FormDialog';
import { ListTable, type Column } from '@/components/core/ListTable';
import { Button } from '@/components/core/Button';
import { accessApi } from '@/features/access/api/access';
import { useAction } from '@/hooks/useAction';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { oversightApi, type Finding } from '../api/oversight';

const EMERGENCY = 'EMERGENCY:';

function EmergencyDialog({
  finding,
  onClose,
  onDone,
}: {
  finding: Finding;
  onClose: () => void;
  onDone: () => void;
}) {
  const t = useTranslations('staff.emergencyReview');
  const tReview = useTranslations('review');
  const format = useFormat();
  const { run, isBusy } = useAction();
  const [note, setNote] = useState('');
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={tReview('emergency.title', { name: finding.patient.fullName })}
      submitLabel={t('confirm')}
      isBusy={isBusy}
      onSubmit={() =>
        run(() => accessApi.reviewEmergency(finding.key.slice(EMERGENCY.length), note.trim()), {
          done: t('confirmed'),
          then: onDone,
        })
      }
    >
      <p>{tReview('emergency.opened', { name: finding.who, time: format.dateTime(finding.at) })}</p>
      <div className="rounded-2xl bg-muted px-4 py-3">
        <p className="text-sm text-muted-foreground">{t('reason')}</p>
        <p>{finding.note}</p>
      </div>
      <TextField
        label={t('note')}
        rows={2}
        value={note}
        onValueChange={setNote}
        maxLength={500}
        autoFocus
      />
    </FormDialog>
  );
}

/** What the clinical lead has to look at, the worst first. The doctor puts it right, not the lead. */
export function FindingsTable({ findings, onDone }: { findings: Finding[]; onDone: () => void }) {
  const t = useTranslations('review');
  const format = useFormat();
  const doctorName = useDoctorName();
  const { run, isBusy } = useAction();
  const [emergency, setEmergency] = useState<Finding | null>(null);

  const text = ({ finding, fields }: Finding) =>
    t(`finding.${finding}`, { fields: fields.map((field) => t(`field.${field}`)).join(', ') });

  const columns: Column<Finding & { id: string }>[] = [
    {
      key: 'patient',
      header: t('columns.patient'),
      className: '@max-2xl:basis-full',
      cell: ({ patient, visitCode }) => (
        <>
          <p className="font-semibold">{patient.fullName}</p>
          <p className="text-sm text-muted-foreground">
            {visitCode && <span className="whitespace-nowrap">{visitCode}, </span>}
            <span className="whitespace-nowrap">{patient.patientCode}</span>
          </p>
        </>
      ),
    },
    {
      key: 'finding',
      header: t('columns.finding'),
      className: '@max-2xl:basis-full',
      cell: (finding) => (
        <>
          <p className={finding.tone === 'BAD' ? 'font-semibold text-destructive' : undefined}>
            {text(finding)}
          </p>
          {finding.note && <p className="text-sm text-muted-foreground">{finding.note}</p>}
        </>
      ),
    },
    { key: 'who', header: t('columns.who'), cell: ({ who }) => doctorName(who) },
    {
      key: 'when',
      header: t('columns.when'),
      className: 'whitespace-nowrap',
      cell: ({ at }) => format.date(at),
    },
    {
      key: 'actions',
      header: t('seen'),
      align: 'right',
      isAction: true,
      cell: (finding) => {
        const isEmergency = finding.finding === 'EMERGENCY';
        return (
          <div className="inline-flex gap-2">
            <Button asChild size="sm" variant="secondary">
              <Link
                aria-label={`${t('open')}: ${finding.patient.fullName}`}
                href={
                  finding.visitId
                    ? `/staff/record/${finding.visitId}`
                    : `/staff/patients?id=${finding.patient.id}`
                }
              >
                {t('open')}
              </Link>
            </Button>
            <Button
              size="sm"
              aria-label={`${t('seen')}: ${finding.patient.fullName}, ${text(finding)}`}
              disabled={isBusy}
              onClick={() =>
                isEmergency
                  ? setEmergency(finding)
                  : run(() => oversightApi.reviewed(finding.key), {
                      done: t('seenDone'),
                      then: onDone,
                    })
              }
            >
              {t('seen')}
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <ListTable
        label={t('tabs.findings')}
        columns={columns}
        rows={findings.map((one) => ({ ...one, id: one.key }))}
      />
      {emergency && (
        <EmergencyDialog
          finding={emergency}
          onClose={() => setEmergency(null)}
          onDone={() => {
            setEmergency(null);
            onDone();
          }}
        />
      )}
    </>
  );
}
