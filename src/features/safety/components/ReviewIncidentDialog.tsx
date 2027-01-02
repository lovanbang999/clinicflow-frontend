'use client';

import { useTranslations } from 'next-intl';
import { CheckField, DateField, SelectField, TextField } from '@/components/core/fields';
import { Facts, type Fact } from '@/components/core/Facts';
import { FormDialog } from '@/components/core/FormDialog';
import { usePatientLine } from '@/components/clinic/Person';
import { Button } from '@/components/core/Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useForm } from '@/hooks/useForm';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { getClinicDateString } from '@/lib/utils/clinic-date';
import { INCIDENT_LEVELS, safetyApi, type Incident } from '../api/safety';
import { harmOf } from '../utils';
import { IncidentState, LevelBadge } from './IncidentBadges';
import { PrintIncident } from './IncidentPaper';

interface ReviewIncidentDialogProps {
  incident: Incident;
  onClose: () => void;
  onDone: () => void;
}

/** What was reported. The lead reads it, nobody changes it. */
function Report({ incident }: { incident: Incident }) {
  const t = useTranslations('safety');
  const format = useFormat();
  const line = usePatientLine();
  const { patient } = incident;
  const told = [
    incident.toldDoctor && t('form.toldDoctor'),
    incident.toldPatient && t('form.toldPatient'),
    incident.toldFamily && t('form.toldFamily'),
  ].filter(Boolean);
  const facts: Fact[] = [
    [
      t('review.patient'),
      patient
        ? [patient.fullName, line(patient, { withBirth: false })].join(', ')
        : t('incidents.noPatient'),
    ],
    [t('review.placeTime'), [incident.place, format.dateTime(incident.happenedAt)].join(', ')],
    [t('review.medicine'), incident.medicine],
    [t('review.what'), incident.what],
    [t('review.action'), incident.action],
    [t('review.idea'), incident.suggestion],
    [t('review.told'), told.join(', ') || t('review.nobodyTold')],
    [t('review.reporter'), incident.reportedBy],
    [t('review.witness'), incident.witness],
    [
      t('review.called'),
      incident.calledAt &&
        t('review.calledLine', {
          to: incident.calledTo ?? '',
          time: format.dateTime(incident.calledAt),
        }),
    ],
  ];
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <LevelBadge level={incident.level} />
        <IncidentState incident={incident} />
      </div>
      <Facts facts={facts} />
      <div className="flex flex-wrap gap-2">
        {incident.visitId && (
          <Button asChild variant="secondary">
            <Link href={`/staff/record/${incident.visitId}`}>{t('review.record')}</Link>
          </Button>
        )}
        <PrintIncident incident={incident} />
      </div>
    </>
  );
}

function ClosedIncident({
  incident,
  onClose,
}: Pick<ReviewIncidentDialogProps, 'incident' | 'onClose'>) {
  const t = useTranslations('safety');
  const format = useFormat();
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent aria-describedby={undefined} className="grid max-w-180 gap-4">
        <DialogHeader>
          <DialogTitle>{[incident.number, t(`kinds.${incident.kind}`)].join(', ')}</DialogTitle>
        </DialogHeader>
        <Report incident={incident} />
        <section className="grid gap-3 border-t border-border pt-4">
          <h3 className="font-semibold">{t('review.analysis')}</h3>
          <Facts
            facts={[
              [t('review.cause'), incident.cause],
              [t('review.prevention'), incident.prevention],
              [
                t('review.responsible'),
                incident.responsible &&
                  incident.dueOn &&
                  t('review.before', {
                    name: incident.responsible,
                    date: format.date(incident.dueOn),
                  }),
              ],
              [
                t('review.sent'),
                incident.sentOn &&
                  [incident.sentTo, format.date(incident.sentOn)].filter(Boolean).join(', '),
              ],
              [
                t('review.closedBy'),
                incident.closedAt &&
                  t('review.closedLine', {
                    name: incident.closedBy ?? '',
                    time: format.dateTime(incident.closedAt),
                  }),
              ],
            ]}
          />
        </section>
      </DialogContent>
    </Dialog>
  );
}

const dayText = (day: string | null) => day?.slice(0, 10) ?? '';

function OpenIncident({ incident, onClose, onDone }: ReviewIncidentDialogProps) {
  const t = useTranslations('safety');
  const { run, isBusy } = useAction();
  const { data: staff } = useApiData(() => safetyApi.staff(), [], []);
  const [form, set] = useForm(() => ({
    level: incident.level,
    cause: incident.cause ?? '',
    prevention: incident.prevention ?? '',
    responsibleId: incident.responsibleId ?? '',
    dueOn: dayText(incident.dueOn),
    sentOn: dayText(incident.sentOn),
    sentTo: incident.sentTo ?? '',
    close: false,
  }));
  const today = getClinicDateString();
  const isReaction = incident.kind === 'DRUG_REACTION';
  const mayBeSent = isReaction || harmOf(form.level) === 'severe' || !!form.sentOn || !!form.sentTo;

  // What is still missing before it can be closed is the backend's to say
  const save = () =>
    run(
      () =>
        safetyApi.review(incident.id, {
          level: form.level,
          cause: form.cause.trim() || undefined,
          prevention: form.prevention.trim() || undefined,
          responsibleId: form.responsibleId || undefined,
          dueOn: form.dueOn || undefined,
          sentOn: form.sentOn || undefined,
          sentTo: form.sentTo.trim() || undefined,
          close: form.close || undefined,
        }),
      { done: t(form.close ? 'review.closedDone' : 'review.saved'), then: onDone },
    );

  return (
    <FormDialog
      isOpen
      isWide
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={[incident.number, t(`kinds.${incident.kind}`)].join(', ')}
      submitLabel={t('review.save')}
      isBusy={isBusy}
      onSubmit={() => void save()}
    >
      <Report incident={incident} />
      <section className="grid gap-4 border-t border-border pt-4">
        <h3 className="font-semibold">{t('review.analysis')}</h3>
        <SelectField
          label={t('review.level')}
          options={INCIDENT_LEVELS.map((level) => ({ value: level, label: t(`levels.${level}`) }))}
          value={form.level}
          onValueChange={(level) => set({ level })}
        />
        <TextField
          label={t('review.cause')}
          rows={2}
          maxLength={1000}
          value={form.cause}
          onValueChange={(cause) => set({ cause })}
        />
        <TextField
          label={t('review.prevention')}
          rows={2}
          maxLength={1000}
          value={form.prevention}
          onValueChange={(prevention) => set({ prevention })}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t('review.responsible')}
            placeholder={t('review.chooseResponsible')}
            options={staff.map(({ id, fullName }) => ({ value: id, label: fullName }))}
            value={form.responsibleId}
            onValueChange={(responsibleId) => set({ responsibleId })}
          />
          <DateField
            label={t('review.dueOn')}
            min={
              incident.dueOn && dayText(incident.dueOn) < today ? dayText(incident.dueOn) : today
            }
            value={form.dueOn}
            onValueChange={(dueOn) => set({ dueOn })}
          />
          {mayBeSent && (
            <>
              <DateField
                label={t(isReaction ? 'review.sentOnReaction' : 'review.sentOn')}
                max={today}
                value={form.sentOn}
                onValueChange={(sentOn) => set({ sentOn })}
              />
              <TextField
                label={t('review.sentTo')}
                hint={isReaction ? t('review.reactionCentre') : undefined}
                maxLength={200}
                value={form.sentTo}
                onValueChange={(sentTo) => set({ sentTo })}
              />
            </>
          )}
        </div>
        <CheckField
          label={t('review.close')}
          checked={form.close}
          onCheckedChange={(close) => set({ close })}
        />
      </section>
    </FormDialog>
  );
}

export function ReviewIncidentDialog(props: ReviewIncidentDialogProps) {
  return props.incident.status === 'CLOSED' ? (
    <ClosedIncident {...props} />
  ) : (
    <OpenIncident {...props} />
  );
}
