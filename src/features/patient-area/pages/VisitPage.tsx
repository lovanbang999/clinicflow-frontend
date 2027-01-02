'use client';

import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { CaretRightIcon, FileTextIcon } from '@phosphor-icons/react';
import { Facts } from '@/components/core/Facts';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { Skeleton } from '@/components/ui/skeleton';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import { useBoard } from '@/hooks/useBoard';
import { useDoctorName } from '@/hooks/useDoctorName';
import { useFormat } from '@/hooks/useFormat';
import { useSpecialtyName } from '@/hooks/useSpecialtyName';
import { Link } from '@/i18n/navigation';
import { meApi } from '../api/me';
import type { FollowUp, MyVisitDetail } from '../api/types';
import { DoctorPhoto } from '../components/DoctorPhoto';
import { FollowUpNote } from '../components/FollowUpNote';
import { PatientPage } from '../components/PatientPage';
import { ResultCard } from '../components/ResultCard';
import { VisitTicket } from '../components/VisitTicket';
import { Vitals } from '../components/Vitals';
import { papersOf } from '../utils/papers';

export default function VisitPage() {
  const { id } = useParams<{ id: string }>();
  const board = useBoard(async () => {
    const [visit, appointments] = await Promise.all([meApi.visit(id), meApi.appointments()]);
    return { visit, followUp: appointments.followUps.find(({ visitId }) => visitId === id) };
  }, [id]);
  return (
    <DataState
      {...board}
      onRetry={board.reload}
      loading={<Skeleton className="h-140 rounded-2xl" />}
    >
      {({ visit, followUp }) => <Visit visit={visit} followUp={followUp} />}
    </DataState>
  );
}

function Visit({ visit, followUp }: { visit: MyVisitDetail; followUp: FollowUp | undefined }) {
  const t = useTranslations('portalRecords.visit');
  const tOutcome = useTranslations('emr.visit.diagnosis.outcomes');
  const format = useFormat();
  const doctorName = useDoctorName();
  const specialtyName = useSpecialtyName();
  const medicineUse = useMedicineUse();
  const { record, prescription, results, resultsToCome, otherDoctors, steps, vitals, doctor, now } =
    visit;
  const isOver = !now && !record;

  return (
    <PatientPage
      title={record?.diagnosisName ?? t(isOver ? 'ended' : 'today')}
      subtitle={`${visit.patientName}, ${format.date(visit.visitDate)}, ${doctorName(doctor.fullName)}`}
      back={
        record
          ? { href: '/patient/records', label: t('toRecords') }
          : { href: '/patient', label: t('toHome') }
      }
      actions={
        record && (
          <Button asChild variant="secondary">
            <Link href={`/patient/visits/${visit.id}/document`}>
              <Icon icon={FileTextIcon} size={18} />
              {t('openRecord')}
            </Link>
          </Button>
        )
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
          {now && <VisitTicket visit={visit} />}
          {isOver && <Notice title={t('noRecord')}>{visit.endReason}</Notice>}

          {record && (
            <Panel>
              <div className="flex items-center gap-3">
                <DoctorPhoto doctor={doctor} />
                <div>
                  <h2 className="text-[18px] font-semibold tracking-[-0.018em]">{t('advice')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {[
                      doctorName(doctor.fullName),
                      doctor.doctorProfile?.specialties.map(specialtyName).join(', '),
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>
              </div>
              <p className="mt-3.5 whitespace-pre-line">{record.advice || t('noAdvice')}</p>
              {record.followUpDate && (
                <FollowUpNote
                  date={record.followUpDate}
                  note={record.followUpNote}
                  followUp={followUp}
                />
              )}
            </Panel>
          )}

          {prescription && prescription.items.length > 0 && (
            <Panel title={t('prescription')}>
              {prescription.replaces && (
                <Notice
                  tone="warn"
                  title={t('replaces', { code: prescription.replaces.code })}
                  className="mb-3"
                >
                  {prescription.replaceReason}
                </Notice>
              )}
              <ul className="divide-y divide-border">
                {prescription.items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{item.medicineName}</p>
                      <p className="text-sm text-muted-foreground">
                        {medicineUse(item)}, {t('days', { count: item.durationDays })}
                      </p>
                      {item.instructions && <p className="text-sm">{item.instructions}</p>}
                    </div>
                    <p className="whitespace-nowrap font-medium">
                      {format.number(item.quantity)} {item.unit}
                    </p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {results.length > 0 && (
            <Panel title={t('results')}>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                {results.map((result) => (
                  <ResultCard key={result.id} result={result} />
                ))}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">{t('outOfRange')}</p>
            </Panel>
          )}
          {resultsToCome && (
            <Notice title={t('toCome')}>{t(record ? 'toComeSigned' : 'toComeText')}</Notice>
          )}

          {record && (
            <Panel title={t('summary')}>
              <Facts
                className="max-sm:grid-cols-1 max-sm:gap-y-1"
                facts={[
                  [t('reason'), record.reason],
                  [t('history'), record.illnessHistory],
                  [t('diagnosis'), record.diagnosisName],
                  [t('otherDiagnoses'), record.secondaryDiagnoses],
                  [t('outcome'), record.outcome && tOutcome(record.outcome)],
                ]}
              />
              {record.addenda.map(({ id, reason, content, signedAt, signedBy }) => (
                <div key={id} className="mt-4 rounded-xl bg-muted px-3.5 py-3">
                  <p className="font-semibold">
                    {t('addendum', { date: format.date(signedAt), reason })}
                  </p>
                  <p className="whitespace-pre-line">{content}</p>
                  {signedBy && (
                    <p className="mt-1 text-sm text-muted-foreground">{doctorName(signedBy)}</p>
                  )}
                </div>
              ))}
            </Panel>
          )}

          {otherDoctors.length > 0 && (
            <Panel title={t('otherDoctors')}>
              <ul className="divide-y divide-border">
                {otherDoctors.map(({ doctor: other, opinion }) => (
                  <li key={other.id} className="py-3">
                    <p className="font-semibold">{doctorName(other.fullName)}</p>
                    <p className="text-sm text-muted-foreground">
                      {other.doctorProfile?.specialties.map(specialtyName).join(', ')}
                    </p>
                    {opinion && <p className="mt-1 whitespace-pre-line">{opinion}</p>}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <aside className="grid grid-cols-[minmax(0,1fr)] gap-5">
          {steps.length > 0 && !record && (
            <Panel title={t('steps')}>
              <ul className="divide-y divide-border">
                {steps.map(({ id, serviceName, progress, sentOutTo, expectedAt }) => (
                  <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="font-medium">{serviceName}</p>
                      {sentOutTo && (
                        <p className="text-sm text-muted-foreground">
                          {expectedAt
                            ? t('sentOutUntil', { date: format.date(expectedAt) })
                            : t('sentOut')}
                        </p>
                      )}
                    </div>
                    <StatusBadge kind="progress" status={progress} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {record && (
            <Panel title={t('papers')}>
              <ul className="-mx-2">
                {papersOf(visit).map((kind) => (
                  <li key={kind}>
                    <Link
                      href={`/patient/visits/${visit.id}/document?kind=${kind}`}
                      className="focus-ring flex min-h-11 items-center gap-3 rounded-xl px-2 hover:bg-surface"
                    >
                      <Icon icon={FileTextIcon} className="text-primary" />
                      <span className="flex-1 font-medium">{t(`paper.${kind}`)}</span>
                      <Icon icon={CaretRightIcon} size={16} className="text-icon" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted-foreground">
                {t('signed', {
                  name: record.signedBy ? doctorName(record.signedBy) : doctorName(doctor.fullName),
                  time: format.dateTime(record.signedAt),
                })}
              </p>
            </Panel>
          )}
          {vitals && (
            <Panel title={t('vitals')}>
              <Vitals vitals={vitals} />
            </Panel>
          )}
          <Panel title={t('costs')}>
            {visit.dueAmount > 0 && (
              <p className="mb-3">{t('due', { amount: format.money(visit.dueAmount) })}</p>
            )}
            <Button asChild variant="secondary" className="w-full">
              <Link href="/patient/invoices">{t('toInvoices')}</Link>
            </Button>
          </Panel>
        </aside>
      </div>
    </PatientPage>
  );
}
