import { CheckCircleIcon, ClockIcon, CoinsIcon, PulseIcon, StarIcon, XCircleIcon } from '@phosphor-icons/react';
import { Skeleton } from '@/components/ui/skeleton';
import { useDoctorSummary } from '@/features/analytics/hooks/useDoctorAnalytics';
import { Period, COLORS } from './constants';
import { Delta } from './SharedComponents';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/hooks/useFormat';

export function SummaryCards({ period }: { period: Period }) {
  const formats = useFormat();
  const { data, isLoading } = useDoctorSummary(period);
  const t = useTranslations('doctorWorkspace');

  const formattedRevenue = data
    ? formats.money(data.revenue)
    : '—';

  const cards = [
    {
      accent: COLORS.BLUE,
      icon: <PulseIcon size={14} className="mr-1" />,
      val: data?.total ?? '—',
      label: t('analytics.summary.total'),
      delta: data?.deltaTotal ?? 0,
    },
    {
      accent: COLORS.TEAL,
      icon: <CheckCircleIcon size={14} className="mr-1" />,
      val: data?.completed ?? '—',
      label: t('analytics.summary.completed'),
      delta: data?.deltaCompleted ?? 0,
    },
    {
      accent: COLORS.AMBER,
      icon: <XCircleIcon size={14} className="mr-1" />,
      val: data?.absentCancel ?? '—',
      label: t('analytics.summary.absentCancel'),
      delta: data?.deltaAbsentCancel ?? 0,
    },
    {
      accent: COLORS.GREEN,
      icon: <CoinsIcon size={14} className="mr-1" />,
      val: formattedRevenue,
      label: t('analytics.summary.revenue'),
      delta: data?.deltaRevenue ?? 0,
    },
    {
      accent: COLORS.PURPLE,
      icon: <ClockIcon size={14} className="mr-1" />,
      val: data ? `${data.avgMinutes}` : '—',
      label: t('analytics.summary.avgMinutes'),
      delta: 0,
    },
    {
      accent: COLORS.CORAL,
      icon: <StarIcon size={14} className="mr-1" />,
      val: data ? `${data.rating}` : '—',
      label: t('analytics.summary.rating'),
      delta: 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c, i) => (
        <div key={i} className="bg-card rounded-2xl border border-border p-4 relative overflow-hidden cursor-pointer hover:border-primary/25 transition-colors">
          <div className="h-[3px] w-8 rounded-full mb-3" style={{ background: c.accent }} />
          <div className="absolute top-3 right-3"><Delta value={c.delta} /></div>
          {isLoading
            ? <Skeleton className="h-7 w-20 mb-1 rounded-lg" />
            : <div className="text-[17px] sm:text-[18px] lg:text-[19px] font-bold text-foreground leading-none truncate" title={String(c.val)}>{c.val}</div>
          }
          <div className="flex items-center text-xs text-muted-foreground mt-1.5" style={{ color: c.accent }}>
            {c.icon}<span className="text-muted-foreground">{c.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
