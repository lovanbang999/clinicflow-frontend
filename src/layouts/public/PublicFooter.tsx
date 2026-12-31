import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { phoneLink } from '@/features/public-site/utils/links';
import { Link } from '@/i18n/navigation';
import type { PublicClinic } from '@/lib/api/public-data';
import { BRAND_NAME } from '@/lib/seo/site';

const LINK = 'focus-ring inline-block rounded-md py-1.5 hover:text-primary hover:underline md:py-0.5';

export function PublicFooter({ clinic }: { clinic: PublicClinic | null }) {
  const t = useTranslations('site.footer');
  const tCommon = useTranslations('common');
  const columns = [
    {
      title: t('patients'),
      links: [
        { href: '/patient/book', label: t('book') },
        { href: '/patient/services', label: t('tests') },
        ...(clinic?.hasAssistant ? [{ href: '/patient/chat', label: t('assistant') }] : []),
        { href: '/#questions', label: t('questions') },
      ],
    },
    {
      title: t('clinic'),
      links: [
        { href: '/privacy', label: t('privacy') },
        { href: '/booking-rules', label: t('rules') },
        { href: '/terms', label: t('terms') },
        { href: '/staff/login', label: t('staff') },
      ],
    },
  ];

  return (
    <footer className="border-t border-input text-muted-foreground print:hidden">
      <div className="mx-auto grid max-w-[1080px] grid-cols-2 gap-x-7 gap-y-6 px-4 pt-8 pb-10 md:grid-cols-[1.5fr_1fr_1fr] md:px-6">
        <div className="max-md:col-span-2">
          <p className="mb-2.5 flex items-center gap-2.5 font-semibold text-foreground">
            <Image src="/logo.svg" alt="" width={32} height={32} />
            {BRAND_NAME}
          </p>
          {clinic && (
            <>
              <p>{clinic.name}</p>
              <p>{clinic.address}</p>
              {clinic.phone && (
                <a href={phoneLink(clinic.phone)} className={LINK}>
                  {clinic.phone}
                </a>
              )}
            </>
          )}
        </div>
        {columns.map(({ title, links }) => (
          <div key={title}>
            <h2 className="mb-2 text-sm font-semibold text-foreground">{title}</h2>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={LINK}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="col-span-full border-t border-border pt-4 text-xs leading-relaxed">
          {clinic?.licenseNumber && `${t('license', { number: clinic.licenseNumber })} `}
          {tCommon('learning')} {t('sample')}
        </p>
      </div>
    </footer>
  );
}
