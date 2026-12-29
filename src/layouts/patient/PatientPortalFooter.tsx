import { useTranslations } from 'next-intl';
import { BRAND_NAME } from '@/lib/seo/site';

export function PatientPortalFooter() {
  const t = useTranslations('patientOverview');
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pt-4 pb-28 text-sm text-muted-foreground md:px-6 md:pb-10 print:hidden">
      {t('footerNote', { year: String(new Date().getFullYear()), brand: BRAND_NAME })}
    </footer>
  );
}
