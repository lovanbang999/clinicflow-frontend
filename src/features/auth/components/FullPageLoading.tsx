import { useTranslations } from 'next-intl';
import { Spinner } from '@/components/ui/spinner';

export function FullPageLoading() {
  const t = useTranslations('common');
  return (
    <div
      role="status"
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-surface"
    >
      <Spinner className="size-8 text-primary" />
      <p className="text-sm text-muted-ink">{t('loading')}</p>
    </div>
  );
}
