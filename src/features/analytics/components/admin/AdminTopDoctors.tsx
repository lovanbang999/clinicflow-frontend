'use client';

import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { TopDoctorItem } from '@/features/analytics/api/dashboard';
import { StethoscopeIcon } from '@phosphor-icons/react';
import { useDoctorName } from '@/hooks/useDoctorName';

const AVATAR_COLORS = [
  'bg-soft text-primary',
  'bg-lab-soft text-lab',
  'bg-done-soft text-done',
  'bg-warn-soft text-warn',
  'bg-destructive-soft text-destructive',
];

function EmptyTopDoctors({ t }: { t: ReturnType<typeof useTranslations> }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-8 gap-3">
      {/* Inline SVG illustration */}
      <StethoscopeIcon size={48} aria-hidden className="text-muted-foreground" />

      <p className="text-sm font-semibold text-muted-foreground text-center">
        {t('emptyTitle')}
      </p>
      <p className="text-xs text-muted-foreground text-center max-w-[160px] leading-relaxed">
        {t('emptySubtitle')}
      </p>
    </div>
  );
}

export function AdminTopDoctors({ doctors }: { doctors: TopDoctorItem[] }) {
  const t = useTranslations('adminOverview.topDoctors');
  const doctorName = useDoctorName();
  const docList = Array.isArray(doctors) ? doctors : [];
  const max = Math.max(...docList.map((d) => d.patientsCount), 1);
  const isEmpty = docList.length === 0;

  return (
    <div className="h-full bg-card rounded-2xl p-6 border border-border shadow-sm flex flex-col">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h3 className="text-base font-bold text-foreground">{t('title')}</h3>
          <p className="text-muted-foreground text-xs font-medium mt-0.5">{t('subtitle')}</p>
        </div>
        <Link href="/admin/doctors" className="text-primary text-xs font-bold hover:underline">
          {t('viewAll')}
        </Link>
      </div>

      {isEmpty ? (
        <EmptyTopDoctors t={t} />
      ) : (
        <div className="space-y-4">
          {docList.map((doc, i) => {
            const initials = doc.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2);
            const barPct = Math.round((doc.patientsCount / max) * 100);
            return (
              <div key={doc.id}>
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-xs font-bold text-muted-foreground w-4 text-center shrink-0">
                    {i + 1}
                  </span>
                  <div
                    className={`size-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}
                  >
                    {initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between mb-1.5">
                      <p className="text-sm font-semibold text-foreground truncate pr-2">
                        {doctorName(doc.name)}
                      </p>
                      <span className="text-xs font-bold text-muted-foreground shrink-0 whitespace-nowrap">
                        {t('visits', { count: doc.patientsCount })}
                      </span>
                    </div>
                    <div className="w-full max-w-[200px] h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary/70 rounded-full transition-all duration-500"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
