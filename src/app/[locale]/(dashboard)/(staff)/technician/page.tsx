import { getTranslations } from 'next-intl/server';
import { TechnicianStatsGrid } from '@/features/lab/components/TechnicianStatsGrid';
import { Link } from '@/i18n/navigation';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr';

export default async function TechnicianDashboardPage() {
  const t = await getTranslations('technicianWorklist');

  return (
    <div className="space-y-8 pb-10 p-8 mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-2">{t('dashboard')}</h1>
        <p className="text-muted-foreground">
          {t('statsSubtitle')}
        </p>
      </div>

      <TechnicianStatsGrid />

      <div className="bg-card rounded-2xl p-8 border border-border shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-2">{t('labWorklist')}</h2>
          <p className="text-muted-foreground">
            {t('worklistSubtitle')}
          </p>
        </div>
        <Link 
          href="/technician/lab-worklist"
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-medium transition-colors cursor-pointer"
        >
          {t('goToWorklist')}
          <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}
