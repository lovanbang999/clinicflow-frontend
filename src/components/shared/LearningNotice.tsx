import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

/** On every page: nobody should take this for a real clinic. */
export function LearningNotice({ className }: { className?: string }) {
  const t = useTranslations('common');
  return <p className={cn('px-4 pt-2 text-center text-xs text-muted-ink print:hidden', className)}>{t('learning')}</p>;
}
