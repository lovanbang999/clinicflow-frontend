'use client';

import { useTranslations } from 'next-intl';
import { TextLink } from '@/components/core/TextLink';
import { StatusBadge } from '@/components/clinic/StatusBadge';
import { visitStep } from '@/features/visits/utils/visit-step';
import { useFormat } from '@/hooks/useFormat';
import { analyticsApi, type RecentVisit } from '../../api/analytics';
import { ReportCard } from './ReportCard';

interface RowProps {
  name: string;
  detail?: string | null;
  /** On the left, for example a time. */
  lead?: string | null;
  /** The visit with a record to open. Somebody who has not come has none. */
  visitId?: string;
  badge: React.ReactNode;
}

function Row({ name, detail, lead, visitId, badge }: RowProps) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      {lead && <span className="w-12 shrink-0 text-muted-foreground tabular-nums">{lead}</span>}
      <div className="min-w-0 flex-1">
        {visitId ? (
          <TextLink href={`/staff/record/${visitId}`} tone="plain">
            {name}
          </TextLink>
        ) : (
          <p className="font-semibold">{name}</p>
        )}
        {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
      </div>
      {badge}
    </li>
  );
}

/** Where the visit is. Payment and medicine are not a doctor's work and stay out. */
const VisitPlace = ({ visit }: { visit: Pick<RecentVisit, 'status' | 'station'> }) => (
  <StatusBadge kind="visit" status={visitStep({ ...visit, owes: false, medicineStep: null })} />
);

export function TodayCard() {
  const t = useTranslations('doctorWorkspace.analytics.today');
  return (
    <ReportCard title={t('title')} load={analyticsApi.getDoctorToday} empty={t('empty')}>
      {(rows) => (
        <ul className="divide-y divide-border">
          {rows.map(({ id, time, patientName, visit, booking }) => (
            <Row
              key={id}
              name={patientName}
              detail={booking?.serviceName}
              lead={time}
              visitId={visit ? id : undefined}
              badge={
                visit ? (
                  <VisitPlace visit={visit} />
                ) : (
                  booking && <StatusBadge kind="booking" status={booking.status} />
                )
              }
            />
          ))}
        </ul>
      )}
    </ReportCard>
  );
}

export function RecentVisitsCard() {
  const t = useTranslations('doctorWorkspace.analytics.recent');
  const format = useFormat();
  return (
    <ReportCard title={t('title')} load={analyticsApi.getDoctorRecentVisits}>
      {(visits) => (
        <ul className="divide-y divide-border">
          {visits.map((visit) => (
            <Row
              key={visit.id}
              name={visit.patientProfile.fullName}
              detail={[format.date(visit.visitDate), visit.medicalRecord?.diagnosisName]
                .filter(Boolean)
                .join(', ')}
              visitId={visit.id}
              badge={<VisitPlace visit={visit} />}
            />
          ))}
        </ul>
      )}
    </ReportCard>
  );
}
