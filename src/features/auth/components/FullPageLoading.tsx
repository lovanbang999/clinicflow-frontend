import { useTranslations } from 'next-intl';
import { Spinner } from '@/components/ui/spinner';

export function FullPageLoading() {
  const t = useTranslations('common');
  return (
    <div
      role="status"
      className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#f6f7f8]"
    >
      <Spinner className="size-8 text-[#1392ec]" />
      <p className="text-sm text-slate-600">{t('loading')}</p>
    </div>
  );
}
