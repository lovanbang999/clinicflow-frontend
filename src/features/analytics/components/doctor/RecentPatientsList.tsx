import { Skeleton } from '@/components/ui/skeleton';
import { useDoctorRecentPatients } from '@/features/analytics/hooks/useDoctorAnalytics';
import { CardShell, CardTitle, Avatar, StatusBadge } from './SharedComponents';
import { useTranslations } from 'next-intl';

export function RecentPatientsList() {
  const { data, isLoading } = useDoctorRecentPatients();
  const t = useTranslations('doctorWorkspace');

  return (
    <CardShell>
      <CardTitle title={t('analytics.recentPatients.title')} sub={t('analytics.recentPatients.sub')} />
      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-xl" />)}</div>
      ) : data.length === 0 ? (
        <div className="h-32 flex items-center justify-center text-sm text-muted-foreground">
          {t('noData')}
        </div>
      ) : (
        <div className="divide-y divide-border">
          {data.map((p) => {
            const name = p.patientProfile?.fullName ?? t('analytics.recentPatients.defaultPatient');
            const time = p.startTime ? p.startTime.slice(0, 5) : '';
            const diag = p.medicalRecord?.diagnosisName;
            const svc = p.service?.name;
            const meta = [p.patientProfile?.patientCode, diag ?? svc, time].filter(Boolean).join(' · ');
            return (
              <div key={p.id} className="flex items-center gap-3 py-2.5 cursor-pointer hover:opacity-80 transition-opacity">
                <Avatar name={name} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-foreground truncate">{name}</div>
                  <div className="text-xs text-muted-foreground truncate">{meta}</div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            );
          })}
        </div>
      )}
    </CardShell>
  );
}
