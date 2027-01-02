'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PillIcon, PlusIcon } from '@phosphor-icons/react';
import { Surface } from '@/components/core/Surface';
import { FormDialog } from '@/components/core/FormDialog';
import { SelectField, TextField } from '@/components/core/fields';
import { Notice } from '@/components/core/Notice';
import { Panel } from '@/components/core/Panel';
import { Badge } from '@/components/core/Badge';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { EmptyState } from '@/components/core/EmptyState';
import { Icon } from '@/components/core/Icon';
import { useMedicineUse } from '@/features/medical-records/hooks/useMedicineUse';
import { useAction } from '@/hooks/useAction';
import { useApiData } from '@/hooks/useApiData';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import { meApi } from '../api/me';
import type { Course, FamilyMember, MyMedicines } from '../api/types';
import { ClosedNote, WhoFilter } from '../components/Family';
import { MedicinesToday } from '../components/MedicinesToday';
import { PatientPage, Section } from '../components/PatientPage';
import { Row, Rows } from '../components/Rows';
import { useWho } from '../hooks/useWho';

/** With this many days left it is time to ask for more. */
const NEARLY_OUT = 5;

export default function MedicinesPage() {
  const t = useTranslations('portal.medicines');
  const [isReporting, setIsReporting] = useState(false);
  const found = useApiData<{ people: FamilyMember[]; medicines: MyMedicines } | null>(async () => {
    const [people, medicines] = await Promise.all([meApi.people(), meApi.medicines()]);
    return { people, medicines };
  }, null);
  return (
    <PatientPage
      title={t('title')}
      actions={
        <Button variant="secondary" onClick={() => setIsReporting(true)}>
          <Icon icon={PlusIcon} size={18} />
          {t('report')}
        </Button>
      }
    >
      <DataState {...found} onRetry={found.refetch}>
        {({ people, medicines }) => (
          <>
            <Lists people={people} medicines={medicines} />
            {isReporting && (
              <AllergyDialog
                people={people.filter(({ canOpen }) => canOpen)}
                onClose={() => setIsReporting(false)}
                onReported={() => void found.refetch()}
              />
            )}
          </>
        )}
      </DataState>
    </PatientPage>
  );
}

function Lists({ people, medicines }: { people: FamilyMember[]; medicines: MyMedicines }) {
  const t = useTranslations('portal.medicines');
  const format = useFormat();
  const { who, ofWho } = useWho(people);
  const courses = ofWho(medicines.courses);
  const current = courses.filter(({ isCurrent }) => isCurrent);
  const waiting = courses.filter(({ isWaiting }) => isWaiting);
  const old = courses.filter(({ isCurrent, isWaiting }) => !isCurrent && !isWaiting);
  const persons = medicines.people.filter(({ id }) => !who || who === id);

  return (
    <>
      <WhoFilter people={people} />
      <ClosedNote people={people} />
      {ofWho(medicines.replaced).map(({ visitId, patientName, oldCode, reason, stopped }) => (
        <Notice
          key={visitId}
          tone="warn"
          title={t('replaced', { name: patientName, code: oldCode })}
          action={
            <Button asChild size="sm" variant="secondary">
              <Link href={`/patient/visits/${visitId}`}>{t('newOne')}</Link>
            </Button>
          }
        >
          {reason}
          {stopped.length > 0 && ` ${t('stopped', { list: stopped.join(', ') })}`}
        </Notice>
      ))}
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          {waiting.length > 0 && (
            <Section title={t('waiting')}>
              <Rows>
                {waiting.map(({ id, medicineName, patientName, quantity, unit, isPaid }) => (
                  <Row
                    key={id}
                    icon={PillIcon}
                    title={medicineName}
                    detail={`${patientName}, ${format.number(quantity)} ${unit ?? ''}`}
                    end={<Badge variant="warn">{t(isPaid ? 'collect' : 'payFirst')}</Badge>}
                  />
                ))}
              </Rows>
            </Section>
          )}
          <Section title={t('current')}>
            {current.length ? (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
                {current.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <EmptyState icon={PillIcon} title={t('none')} hint={t('noneHint')} isCard />
            )}
          </Section>
          {old.length > 0 && (
            <Section title={t('old')}>
              <p className="-mt-1 text-muted-foreground">{t('oldHint')}</p>
              <Rows>
                {old.map(({ id, medicineName, patientName, visitDate, visitId }) => (
                  <Row
                    key={id}
                    href={`/patient/visits/${visitId}`}
                    date={visitDate}
                    title={medicineName}
                    detail={patientName}
                  />
                ))}
              </Rows>
            </Section>
          )}
        </div>
        <aside className="grid grid-cols-[minmax(0,1fr)] gap-5">
          <Panel title={t('today')}>
            <MedicinesToday courses={current} />
          </Panel>
          <Panel title={t('allergies')}>
            <ul className="divide-y divide-border">
              {persons.map(({ id, fullName, allergyStatus, allergyList }) => (
                <li key={id} className="py-3 first:pt-0 last:pb-0">
                  <p className="font-semibold">{fullName}</p>
                  {allergyList.length > 0 ? (
                    allergyList.map(({ id: allergyId, substance, reaction, needsConfirming }) => (
                      <p key={allergyId} className="mt-1 flex flex-wrap items-center gap-2">
                        <span>{[substance, reaction].filter(Boolean).join(', ')}</span>
                        {needsConfirming && <Badge variant="warn">{t('unconfirmed')}</Badge>}
                      </p>
                    ))
                  ) : (
                    <p className="text-muted-foreground">
                      {t(allergyStatus === 'NONE' ? 'noAllergy' : 'allergyUnknown')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </>
  );
}

function CourseCard({ course }: { course: Course }) {
  const t = useTranslations('portal.medicines');
  const format = useFormat();
  const medicineUse = useMedicineUse();
  const { medicineName, patientName, instructions, daysLeft, endsOn, diagnosisName, visitId } =
    course;
  const isNearlyOut = daysLeft !== null && daysLeft <= NEARLY_OUT;
  return (
    <Surface as="article" className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h3 className="text-[17px] font-semibold">{medicineName}</h3>
        <p>{medicineUse(course)}</p>
        {instructions && <p className="text-muted-ink">{instructions}</p>}
        <p className="mt-1.5 text-sm text-muted-foreground">
          {[patientName, diagnosisName].filter(Boolean).join(', ')}
        </p>
        <Link
          href={`/patient/visits/${visitId}`}
          className="focus-ring inline-block rounded-md py-1 font-medium text-primary hover:underline"
        >
          {t('openVisit')}
        </Link>
      </div>
      {daysLeft !== null && endsOn && (
        <div className="text-right max-sm:text-left">
          <Badge variant={isNearlyOut ? 'warn' : 'secondary'}>
            {t('daysLeft', { count: daysLeft })}
          </Badge>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('until', { date: format.dayMonth(endsOn) })}
          </p>
        </div>
      )}
    </Surface>
  );
}

interface AllergyDialogProps {
  people: FamilyMember[];
  onClose: () => void;
  onReported: () => void;
}

/** What a patient says counts at once, and staff ask about it at the next visit. */
function AllergyDialog({ people, onClose, onReported }: AllergyDialogProps) {
  const t = useTranslations('portal.allergy');
  const { who } = useWho(people);
  const { run, isBusy } = useAction();
  const [patientProfileId, setPerson] = useState(who ?? people[0]?.id ?? '');
  const [substance, setSubstance] = useState('');
  const [reaction, setReaction] = useState('');
  return (
    <FormDialog
      isOpen
      onOpenChange={onClose}
      title={t('title')}
      description={t('text')}
      submitLabel={t('save')}
      isBusy={isBusy}
      blocked={!substance.trim() && t('needSubstance')}
      onSubmit={() =>
        void run(
          () =>
            meApi.reportAllergy({
              patientProfileId,
              substance: substance.trim(),
              reaction: reaction.trim(),
            }),
          {
            done: t('saved'),
            then: () => {
              onReported();
              onClose();
            },
          },
        )
      }
    >
      {people.length > 1 && (
        <SelectField
          label={t('person')}
          value={patientProfileId}
          onValueChange={setPerson}
          options={people.map(({ id, fullName }) => ({ value: id, label: fullName }))}
        />
      )}
      <TextField
        label={t('substance')}
        hint={t('substanceHint')}
        value={substance}
        onValueChange={setSubstance}
        maxLength={100}
        autoFocus
      />
      <TextField
        label={t('reaction')}
        hint={t('reactionHint')}
        value={reaction}
        onValueChange={setReaction}
        maxLength={200}
      />
    </FormDialog>
  );
}
