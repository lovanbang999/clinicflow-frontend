import { useTranslations } from 'next-intl';
import { Button } from '@/components/core/Button';
import { Link } from '@/i18n/navigation';
import { NotFoundNumber } from './NotFoundNumber';

export function NotFoundContent() {
  const t = useTranslations('site.notFound');
  const tFooter = useTranslations('site.footer');

  return (
    <div className="mx-auto flex min-h-[58vh] max-w-135 flex-col items-center justify-center px-4 py-16 text-center md:px-6 md:py-24">
      <NotFoundNumber className="justify-center" />
      <h1 className="mt-6 text-[30px] leading-[1.15] font-bold tracking-[-0.04em] text-balance md:text-[38px]">
        {t('title')}
      </h1>
      <p className="mt-3 max-w-[42ch] text-[16px] leading-relaxed text-muted-ink md:text-[17px]">
        {t('description')}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 max-sm:w-full max-sm:flex-col">
        <Button asChild size="lg" className="max-sm:w-full">
          <Link href="/">{t('home')}</Link>
        </Button>
        <Button asChild size="lg" variant="secondary" className="max-sm:w-full">
          <Link href="/patient/book">{tFooter('book')}</Link>
        </Button>
      </div>
    </div>
  );
}
