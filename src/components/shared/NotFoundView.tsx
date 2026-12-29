import { useTranslations } from 'next-intl';
import { SignpostIcon } from '@phosphor-icons/react/dist/ssr';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export function NotFoundView({ homeHref }: { homeHref: string }) {
  const t = useTranslations('ui.notFound');
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center p-6 text-center">
      <SignpostIcon size={40} aria-hidden className="text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-bold">{t('title')}</h1>
      <p className="mt-1 text-muted-foreground">{t('description')}</p>
      <Button asChild className="mt-6">
        <Link href={homeHref}>{t('home')}</Link>
      </Button>
    </div>
  );
}
