'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, FileTextIcon, PlusIcon } from '@phosphor-icons/react';
import { AllergyBadge } from '@/components/clinic/PatientBanner';
import { allergiesOf, PriorityBadge, usePatientLine } from '@/components/clinic/Person';
import { Notice } from '@/components/core/Notice';
import { VisitTrack } from '@/components/clinic/VisitTrack';
import { Avatar } from '@/components/core/Avatar';
import { Button } from '@/components/core/Button';
import { DataState } from '@/components/core/DataState';
import { Icon } from '@/components/core/Icon';
import { RedoDialog } from '@/features/lab/components/desk/CheckDialogs';
import {
  EndObservationDialog,
  ProcedureDialog,
} from '@/features/procedures/components/ProcedureDialogs';
import { reactionIncident } from '@/features/procedures/utils/reaction';
import type { IncidentInput } from '@/features/safety/api/safety';
import { IncidentDialog } from '@/features/safety/components/IncidentDialog';
import { visitsApi, type RecordGaps, type RequiredField } from '@/features/visits/api/visits';
import { AllergyDialog } from '@/features/visits/components/AllergyDialog';
import { ReferDialog } from '@/features/visits/components/DeskDialogs';
import { VitalsDialog } from '@/features/visits/components/VitalsDialog';
import { VitalTiles } from '@/features/visits/components/VitalTiles';
import { WithdrawDialog } from '@/features/visits/components/WithdrawDialog';
import { useApiData } from '@/hooks/useApiData';
import { useDoctorName } from '@/hooks/useDoctorName';
import { Link, useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { NEWS_EVENT } from '@/lib/utils/news';
import type { VisitDetail, VisitOrder, VisitRecord } from '@/types';
import { ConclusionSection, TransferDialog } from '../components/desk/ConclusionSection';
import { Checklist, CostsPanel, PatientPanel } from '../components/desk/ConsultAside';
import { DiagnosisSection } from '../components/desk/DiagnosisSection';
import { DraftStatusLine } from '../components/desk/DraftStatusLine';
import { ExamFields, HistoryFields } from '../components/desk/HistoryExamSections';
import { OrderDialog, ProcedureOrderDialog } from '../components/desk/OrderDialogs';
import {
  ProceduresSection,
  TestsSection,
  type OrderAction,
} from '../components/desk/OrdersSections';
import { FinishPartDialog, Opinions, PartForm } from '../components/desk/PartSection';
import { PrescriptionSection } from '../components/desk/PrescriptionSection';
import { Contents, jumpTo, Section, type SectionId } from '../components/desk/Section';
import { SignDialog } from '../components/desk/SignDialog';
import { useRecordDraft } from '../hooks/useRecordDraft';
import { stepFacts, trackOf } from '@/features/visits/utils/visit-step';

const QUEUE = '/staff/doctor';
const NOT_IN_CARE = 'ACCESS.RECORD.NOT_IN_CARE';

export default function ConsultPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations('consult');
  const visit = useApiData<VisitDetail | null>(() => visitsApi.get(id), null, [id]);

  if (visit.error instanceof ApiError && visit.error.messageCode === NOT_IN_CARE) {
    return (
      <div className="px-4 pt-2 md:px-6">
        <Notice
          tone="warn"
          title={t('denied.title')}
          action={
            <span className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="secondary">
                <Link href={QUEUE}>{t('back')}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/staff/emergency">{t('denied.open')}</Link>
              </Button>
            </span>
          }
        >
          {t('denied.text')}
        </Notice>
      </div>
    );
  }
  return (
    <div className="px-4 pt-2 pb-10 md:px-6">
      <DataState {...visit} onRetry={visit.refetch}>
        {() =>
          visit.data?.medicalRecord && (
            <Consult key={visit.data.id} first={visit.data} record={visit.data.medicalRecord} />
          )
        }
      </DataState>
    </div>
  );
}

type Dialog =
  | {
      kind:
        'vitals' | 'allergies' | 'order' | 'procedure' | 'transfer' | 'refer' | 'sign' | 'finish';
    }
  | { kind: OrderAction; order: VisitOrder }
  | { kind: 'incident'; start: Partial<IncidentInput> };

/** Where each missing item is written. */
const PLACE_OF: Record<Exclude<RequiredField, 'allergies'>, string> = {
  chiefComplaint: 'chiefComplaint',
  illnessHistory: 'illnessHistory',
  exam: 'exam',
  diagnosis: 'diagnosis',
  prescriptionDetails: 'prescription',
  accompaniedBy: 'prescription',
  weight: 'vitals',
  dateOfBirth: 'patient',
  outcome: 'outcome',
  transfer: 'transfer',
};

function Consult({ first, record }: { first: VisitDetail; record: VisitRecord }) {
  const t = useTranslations('consult');
  const router = useRouter();
  const line = usePatientLine();
  const doctorName = useDoctorName();
  const me = useAuthStore((state) => state.user?.id) ?? '';
  const [visit, setVisit] = useState(first);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const draft = useRecordDraft(visit.medicalRecord ?? record, visit.id, setVisit);
  const { adopt, flush } = draft;

  const isInCharge = visit.doctorId === me;
  const part = visit.doctors.find(({ doctorId, role }) => doctorId === me && role === 'INVITED');
  const isInRoom =
    visit.status === 'OPEN' && visit.station === 'WITH_DOCTOR' && visit.currentDoctorId === me;
  const canEdit = isInCharge && isInRoom;
  const canWritePart = !!part && isInRoom;
  const [notes, setNotes] = useState(part?.opinion ?? '');

  const gaps = useApiData<RecordGaps | null>(
    async () => (canEdit ? visitsApi.gaps(visit.id) : null),
    null,
    [canEdit, visit],
  );

  // A result came in, or something else happened to this visit
  useEffect(() => {
    const reload = () => {
      visitsApi.get(visit.id).then(adopt, () => {});
    };
    window.addEventListener(NEWS_EVENT, reload);
    return () => window.removeEventListener(NEWS_EVENT, reload);
  }, [adopt, visit.id]);

  const close = () => setDialog(null);
  /** The patient may have left the room by what was just done. */
  const follow = (next: VisitDetail) => {
    close();
    adopt(next);
    if (next.station !== 'WITH_DOCTOR' || next.currentDoctorId !== me) router.push(QUEUE);
  };
  const reload = async () => {
    close();
    adopt(await visitsApi.get(visit.id));
  };
  /** What was typed is saved before anything moves the patient on. */
  const openAfterSaving = async (next: Dialog) => {
    if (canWritePart && notes.trim())
      await visitsApi.savePart(visit.id, notes.trim()).catch(() => {});
    if (canEdit && !(await flush())) return;
    setDialog(next);
  };

  const patient = visit.patientProfile;
  const hasOpinions = visit.doctors.some(
    ({ role, status, doctorId }) => role === 'INVITED' && status !== 'CANCELLED' && doctorId !== me,
  );
  const isActing = canEdit || canWritePart;
  const sections: SectionId[] = [
    ...(canWritePart || hasOpinions ? (['part'] as const) : []),
    'vitals',
    'history',
    'exam',
    'orders',
    'procedures',
    'diagnosis',
    'prescription',
    'conclusion',
  ];
  const orderOf = (kind: OrderAction) => (dialog?.kind === kind ? dialog.order : null);
  const withdrawn = orderOf('withdraw');
  const redone = orderOf('redo');
  const done = orderOf('do');
  const ended = orderOf('end');
  const add = (next: Dialog, label: string) =>
    isActing && (
      <Button size="sm" variant="secondary" onClick={() => void openAfterSaving(next)}>
        <Icon icon={PlusIcon} size={16} />
        {label}
      </Button>
    );

  const readOnlyText = () => {
    if (visit.signedAt) return t('readOnly.signed');
    if (!isInCharge && !part)
      return t('readOnly.other', { doctor: doctorName(visit.doctor.fullName) });
    return t('readOnly.away');
  };

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Button asChild size="icon" variant="ghost">
          <Link href={QUEUE} aria-label={t('back')}>
            <Icon icon={ArrowLeftIcon} size={20} />
          </Link>
        </Button>
        <Avatar name={patient.fullName} size="lg" />
        <div className="min-w-0 flex-1 basis-52">
          <h1 className="text-[24px] leading-tight font-bold tracking-[-0.03em]">
            {patient.fullName}
          </h1>
          <p className="text-muted-foreground">
            {[visit.code.split('-').at(-1), line(patient)].join(', ')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge {...visit} />
          <AllergyBadge allergies={allergiesOf(patient)} />
        </div>
        <Button asChild variant="secondary">
          <Link href={`/staff/record/${visit.id}`}>
            <Icon icon={FileTextIcon} size={18} />
            {t('print')}
          </Link>
        </Button>
      </header>
      <VisitTrack {...trackOf({ ...visit, ...stepFacts(visit) })} />
      {!isActing && <Notice title={readOnlyText()} />}
      {canEdit && <DraftStatusLine draft={draft} />}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
          <Contents
            label={t('contents')}
            items={sections.map((id) => ({ id, title: t(`sections.${id}`) }))}
          />
          {sections[0] === 'part' && (
            <Section id="part" title={t('sections.part')}>
              {canWritePart && (
                <PartForm visit={visit} me={me} notes={notes} onNotesChange={setNotes} />
              )}
              {hasOpinions && <Opinions visit={visit} except={me} />}
            </Section>
          )}
          <Section
            id="vitals"
            title={t('sections.vitals')}
            actions={
              isActing && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void openAfterSaving({ kind: 'vitals' })}
                >
                  {t(visit.medicalRecord?.systolic ? 'editVitals' : 'measure')}
                </Button>
              )
            }
          >
            <VitalTiles vitals={visit.medicalRecord} unusual={visit.unusualVitals} isFull />
          </Section>
          <Section id="history" title={t('sections.history')}>
            <HistoryFields draft={draft} canEdit={canEdit} />
          </Section>
          <Section id="exam" title={t('sections.exam')}>
            <ExamFields draft={draft} canEdit={canEdit} />
          </Section>
          <Section
            id="orders"
            title={t('sections.orders')}
            actions={add({ kind: 'order' }, t('orders.add'))}
          >
            <TestsSection
              visit={visit}
              canEdit={isActing}
              onAction={(kind, order) => void openAfterSaving({ kind, order })}
            />
          </Section>
          <Section
            id="procedures"
            title={t('sections.procedures')}
            actions={add({ kind: 'procedure' }, t('orders.add'))}
          >
            <ProceduresSection
              visit={visit}
              canEdit={isActing}
              me={me}
              onAction={(kind, order) => void openAfterSaving({ kind, order })}
            />
          </Section>
          <Section id="diagnosis" title={t('sections.diagnosis')}>
            <DiagnosisSection draft={draft} gaps={gaps.data} canEdit={canEdit} />
          </Section>
          <Section id="prescription" title={t('sections.prescription')}>
            <PrescriptionSection
              visit={visit}
              gaps={gaps.data}
              canEdit={canEdit}
              onAskAllergies={() => setDialog({ kind: 'allergies' })}
              beforeSave={flush}
              onSaved={adopt}
            />
          </Section>
          <Section id="conclusion" title={t('sections.conclusion')}>
            <ConclusionSection
              draft={draft}
              canEdit={canEdit}
              onTransfer={() => setDialog({ kind: 'transfer' })}
            />
          </Section>
        </div>

        <aside className="grid gap-4 xl:sticky xl:top-2">
          {canEdit && gaps.data && (
            <Checklist
              gaps={gaps.data}
              onOpen={(field) =>
                field === 'allergies' ? setDialog({ kind: 'allergies' }) : jumpTo(PLACE_OF[field])
              }
            />
          )}
          {canEdit && (
            <div className="grid gap-2">
              <Button size="lg" onClick={() => void openAfterSaving({ kind: 'sign' })}>
                {t('sign.button')}
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => void openAfterSaving({ kind: 'refer' })}
              >
                {t('refer')}
              </Button>
            </div>
          )}
          {canWritePart && (
            <div className="grid gap-2">
              <Button
                size="lg"
                disabled={!notes.trim()}
                aria-describedby="part-note"
                onClick={() => setDialog({ kind: 'finish' })}
              >
                {t('part.finish', { doctor: doctorName(visit.doctor.fullName) })}
              </Button>
              <p id="part-note" className="text-sm text-muted-foreground">
                {notes.trim()
                  ? t('part.note', { doctor: doctorName(visit.doctor.fullName) })
                  : t('part.fill')}
              </p>
            </div>
          )}
          <PatientPanel visit={visit} />
          <CostsPanel visit={visit} />
        </aside>
      </div>

      {dialog?.kind === 'vitals' && (
        <VitalsDialog
          visit={{ ...visit, vitals: visit.medicalRecord }}
          onClose={close}
          onSaved={() => void reload()}
        />
      )}
      {dialog?.kind === 'allergies' && (
        <AllergyDialog
          patient={patient}
          isOpen
          onOpenChange={(isOpen) => !isOpen && close()}
          onSaved={() => void reload()}
        />
      )}
      {dialog?.kind === 'order' && <OrderDialog visit={visit} onClose={close} onDone={follow} />}
      {dialog?.kind === 'procedure' && (
        <ProcedureOrderDialog visit={visit} onClose={close} onDone={follow} />
      )}
      {dialog?.kind === 'transfer' && <TransferDialog draft={draft} onClose={close} />}
      {dialog?.kind === 'refer' && (
        <ReferDialog
          visit={{ ...visit, ...stepFacts(visit) }}
          onClose={close}
          onDone={() => router.push(QUEUE)}
        />
      )}
      {dialog?.kind === 'sign' && (
        <SignDialog
          visit={visit}
          gaps={gaps.data}
          onClose={close}
          onDone={(signed) =>
            router.push(
              signed.medicalRecord?.transferTo ? `/staff/record/${visit.id}?tab=transfer` : QUEUE,
            )
          }
        />
      )}
      {dialog?.kind === 'finish' && (
        <FinishPartDialog
          visit={visit}
          notes={notes}
          onClose={close}
          onDone={() => router.push(QUEUE)}
        />
      )}
      {withdrawn && <WithdrawDialog order={withdrawn} onClose={close} onDone={follow} />}
      {redone && (
        <RedoDialog
          order={redone}
          patientName={patient.fullName}
          onClose={close}
          onDone={() => void visitsApi.get(visit.id).then(follow)}
        />
      )}
      {done && (
        <ProcedureDialog
          order={done}
          patient={patient}
          onClose={close}
          onDone={() => void reload()}
        />
      )}
      {ended && (
        <EndObservationDialog
          order={ended}
          patient={patient}
          onClose={close}
          onDone={(reaction) => {
            void reload().then(() => {
              if (reaction)
                setDialog({ kind: 'incident', start: reactionIncident(ended, visit, reaction) });
            });
          }}
        />
      )}
      {dialog?.kind === 'incident' && (
        <IncidentDialog
          start={dialog.start}
          patientName={patient.fullName}
          onClose={close}
          onDone={close}
        />
      )}
    </div>
  );
}
