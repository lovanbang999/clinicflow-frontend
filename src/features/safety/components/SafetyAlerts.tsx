'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { TextField } from '@/components/clinic/fields';
import { FormDialog } from '@/components/clinic/FormDialog';
import { Notice } from '@/components/clinic/Notice';
import { Button } from '@/components/ui/button';
import { useAction } from '@/hooks/useAction';
import { useBoard } from '@/hooks/useBoard';
import { useFormat } from '@/hooks/useFormat';
import { useNow } from '@/hooks/useNow';
import { Link } from '@/i18n/navigation';
import { can } from '@/lib/auth/permissions';
import { useAuthStore } from '@/lib/store/authStore';
import { safetyApi, type DiseaseReport, type SafetyAlerts as Alerts } from '../api/safety';
import { AcknowledgeDialog } from './AcknowledgeDialog';

/** Diseases are due within a day. The bar comes up when little of it is left. */
const DISEASE_WARN_MS = 4 * 60 * 60 * 1000;
const MAX_BARS = 3;

function ReportDiseaseDialog({ report, onClose, onDone }: { report: DiseaseReport; onClose: () => void; onDone: () => void }) {
  const t = useTranslations('safety.disease');
  const tCare = useTranslations('care');
  const { run, isBusy } = useAction();
  const [how, setHow] = useState('');
  return (
    <FormDialog
      isOpen
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={t('report')}
      description={`${report.visit.patientProfile.fullName}, ${report.name}`}
      submitLabel={t('report')}
      isBusy={isBusy}
      blocked={how.trim().length < 5 && tCare('tooShort', { min: 5 })}
      onSubmit={() => run(() => safetyApi.diseaseReported(report.id, how.trim()), { done: t('saved'), then: onDone })}
    >
      <TextField label={t('how')} hint={t('howHint')} value={how} onValueChange={setHow} maxLength={500} autoFocus />
    </FormDialog>
  );
}

/** What cannot wait, above every staff page until somebody has dealt with it. */
export function SafetyAlerts() {
  const t = useTranslations('safety');
  const format = useFormat();
  const now = useNow();
  const user = useAuthStore((state) => state.user);
  const board = useBoard(() => safetyApi.alerts());
  const [critical, setCritical] = useState<Alerts['critical'][number] | null>(null);
  const [disease, setDisease] = useState<DiseaseReport | null>(null);

  const alerts = board.data;
  if (!alerts || !user) return null;
  const mayExamine = can(user, 'visit.examine');

  const bars = [
    // The lab has its own list, with the call to the doctor on it
    ...(mayExamine || can(user, 'emr.read.all') ? alerts.critical : []).map((alert) => (
      <Notice
        key={alert.id}
        tone="danger"
        isAlert
        title={`${t('critical.result')}: ${alert.patientName}`}
        action={
          mayExamine && (
            <Button size="sm" variant="destructive" className="bg-card" onClick={() => setCritical(alert)}>
              {t('critical.handle')}
            </Button>
          )
        }
      >
        {[
          t('critical.line', { name: alert.serviceName, finding: alert.finding }),
          alert.calledAt && t('critical.called', { to: alert.calledTo ?? '', time: format.time(alert.calledAt) }),
          alert.escalatedAt && t('critical.escalated'),
        ]
          .filter(Boolean)
          .join('. ')}
      </Notice>
    )),
    ...alerts.severeIncidents.map(({ id, number, level }) => (
      <Notice
        key={id}
        tone="danger"
        title={t('severe.line', { number, level })}
        action={
          <Button asChild size="sm" variant="secondary" className="bg-card">
            <Link href="/staff/incidents">{t('severe.open')}</Link>
          </Button>
        }
      />
    )),
    ...alerts.diseases
      .filter(({ dueAt }) => Date.parse(dueAt) - now <= DISEASE_WARN_MS)
      .map((report) => (
        <Notice
          key={report.id}
          tone="danger"
          title={t('disease.line', { disease: report.name, time: format.dateTime(report.dueAt) })}
          action={
            <Button size="sm" variant="secondary" className="bg-card" onClick={() => setDisease(report)}>
              {t('disease.report')}
            </Button>
          }
        >
          {[report.visit.patientProfile.fullName, Date.parse(report.dueAt) < now && t('disease.late')]
            .filter(Boolean)
            .join('. ')}
        </Notice>
      )),
  ];

  if (!bars.length) return null;
  const reload = () => void board.reload();
  return (
    <section aria-label={t('critical.result')} className="grid gap-2 px-4 pt-2 pb-3 md:px-6 print:hidden">
      {bars.slice(0, MAX_BARS)}
      {bars.length > MAX_BARS && (
        <p className="text-sm font-medium text-destructive">{t('more', { count: bars.length - MAX_BARS })}</p>
      )}
      {critical && (
        <AcknowledgeDialog
          alert={critical}
          onClose={() => setCritical(null)}
          onDone={() => {
            setCritical(null);
            reload();
          }}
        />
      )}
      {disease && (
        <ReportDiseaseDialog
          report={disease}
          onClose={() => setDisease(null)}
          onDone={() => {
            setDisease(null);
            reload();
          }}
        />
      )}
    </section>
  );
}
