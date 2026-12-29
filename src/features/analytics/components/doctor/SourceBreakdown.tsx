import { Skeleton } from '@/components/ui/skeleton';
import { useDoctorSummary } from '@/features/analytics/hooks/useDoctorAnalytics';
import { Period, COLORS } from './constants';
import { CardShell, CardTitle } from './SharedComponents';
import { useTranslations } from 'next-intl';

export function SourceBreakdown({ period }: { period: Period }) {
  const { data, isLoading } = useDoctorSummary(period);
  const t = useTranslations('doctorWorkspace');

  const src = data?.sourceBreakdown ?? { online: 0, walkIn: 0, phone: 0 };
  const total = src.online + src.walkIn + src.phone || 1;
  const rows = [
    { label: t('analytics.sourceBreakdown.online'), value: src.online, color: COLORS.BLUE },
    { label: t('analytics.sourceBreakdown.walkIn'), value: src.walkIn, color: COLORS.TEAL },
    { label: t('analytics.sourceBreakdown.phone'),    value: src.phone,  color: COLORS.AMBER },
  ];

  return (
    <CardShell>
      <CardTitle title={t('analytics.sourceBreakdown.title')} sub={t('analytics.sourceBreakdown.sub')} />
      {isLoading ? (
        <Skeleton className="h-28 w-full rounded-xl" />
      ) : (
        <div className="space-y-3">
          {rows.map((r, i) => {
            const pct = Math.round((r.value / total) * 100);
            return (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className="font-semibold text-foreground">{pct}%</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: r.color }} />
                </div>
              </div>
            );
          })}
          <div className="pt-2 border-t border-border flex gap-4">
            {[
              { l: t('analytics.sourceBreakdown.onlineShort'), v: src.online },
              { l: t('analytics.sourceBreakdown.walkInShort'), v: src.walkIn },
              { l: t('analytics.sourceBreakdown.phoneShort'), v: src.phone }
            ].map((x, i) => (
              <div key={i}>
                <div className="text-base font-bold text-foreground">{x.v}</div>
                <div className="text-xs text-muted-foreground">{x.l}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </CardShell>
  );
}
