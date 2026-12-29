'use client';

import { useTranslations } from 'next-intl';
import { TopServiceItem } from '@/features/analytics/api/dashboard';
import { Link } from '@/i18n/navigation';
import { useFormat } from '@/hooks/useFormat';

const SERVICE_COLORS = [
  'bg-soft text-primary',
  'bg-done-soft text-done',
  'bg-warn-soft text-warn',
  'bg-destructive-soft text-destructive',
  'bg-lab-soft text-lab',
];

interface Props {
  services: TopServiceItem[];
  viewAllHref?: string;
}

function ServiceInitials({ name, colorClass }: { name: string; colorClass: string }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <span
      className={`inline-flex items-center justify-center w-9 h-9 rounded-xl text-xs font-bold shrink-0 ${colorClass}`}
    >
      {initials || '?'}
    </span>
  );
}

export function AdminTopServices({ services, viewAllHref = '/admin/services' }: Props) {
  const t = useTranslations('adminOverview.topServices');
  const formats = useFormat();
  const safeServices = Array.isArray(services) ? services : [];

  const maxCount = Math.max(...safeServices.map((s) => s.bookingsCount), 1);

  return (
    <div className="h-full bg-card rounded-2xl p-6 border border-border shadow-sm flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-bold text-foreground">{t('title')}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{t('subtitle')}</p>
        </div>
        <Link href={viewAllHref} className="text-primary text-xs font-bold hover:underline">
          {t('viewAll')}
        </Link>
      </div>

      {/* List */}
      {safeServices.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8 text-sm text-muted-foreground">
          {t('noData')}
        </div>
      ) : (
        <ul className="space-y-3">
          {safeServices.map((svc, idx) => {
            const colorClass = SERVICE_COLORS[idx % SERVICE_COLORS.length];
            const barPct = Math.round((svc.bookingsCount / maxCount) * 100);
            return (
              <li key={svc.id ?? idx} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-4 shrink-0 font-semibold">{idx + 1}</span>
                <ServiceInitials name={svc.name} colorClass={colorClass} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground truncate">{svc.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{t('bookings', { count: svc.bookingsCount })}</span>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-1 h-1.5 bg-muted rounded-full overflow-hidden max-w-[200px]">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('revenue', { amount: formats.shortMoney(svc.estimatedRevenue) })}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
