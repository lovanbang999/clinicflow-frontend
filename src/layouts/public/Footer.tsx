import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';

/** Only links that go somewhere: pages still to be written are left out. */
export function LandingFooter() {
  const t = useTranslations('landing.footer');
  const links = [
    { href: '/services', label: t('services') },
    { href: '/doctors', label: t('findDoctor') },
    { href: '/about', label: t('ourStory') },
    { href: '/patient/book', label: t('bookAppointment') },
    { href: '/login', label: t('patientPortal') },
  ];

  return (
    <footer className="bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-start justify-between gap-x-16 gap-y-8">
          <div className="max-w-sm">
            <p className="flex items-center gap-2.5 text-[17px] font-bold tracking-[-0.02em]">
              <Image src="/logo.svg" alt="" width={32} height={32} />
              {BRAND_NAME}
            </p>
            <p className="mt-3 text-muted-foreground">{t('tagline')}</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-12 gap-y-1 sm:grid-cols-3">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="focus-ring inline-flex min-h-11 items-center rounded-md font-medium text-muted-ink hover:text-primary">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-10 text-sm text-muted-foreground">
          {t('copyright', { year: String(new Date().getFullYear()) })}
        </p>
      </div>
    </footer>
  );
}
