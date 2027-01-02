'use client';

import { useTranslations } from 'next-intl';
import { TextLink } from '@/components/core/TextLink';
import { useClinicProfile } from '@/features/settings/hooks/useClinicProfile';
import { Link } from '@/i18n/navigation';
import { BRAND_NAME } from '@/lib/seo/site';

export function PatientPortalFooter() {
  const t = useTranslations('portal.footer');
  const { name, address, phone, licenseNumber } = useClinicProfile();
  const links = [
    { href: '/privacy', label: t('privacy') },
    { href: '/patient/records', label: t('records') },
    { href: '/services', label: t('prices') },
  ];
  return (
    <footer className="mt-6 border-t border-border print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pt-8 pb-32 text-sm sm:grid-cols-3 md:px-6 md:pb-10">
        <div>
          <p className="font-semibold">{name || BRAND_NAME}</p>
          {address && <p className="mt-1 text-muted-foreground">{address}</p>}
          {licenseNumber && (
            <p className="mt-1 text-muted-foreground">{t('license', { number: licenseNumber })}</p>
          )}
        </div>
        <div>
          <p className="font-semibold">{t('contact')}</p>
          {phone && (
            <TextLink href={`tel:${phone.replace(/\s/g, '')}`} className="mt-1 inline-block py-1">
              {phone}
            </TextLink>
          )}
          <p className="mt-1 text-muted-foreground">{t('emergency')}</p>
        </div>
        <div>
          <p className="font-semibold">{t('rights')}</p>
          <ul className="mt-1">
            {links.map(({ href, label }) => (
              <li key={label}>
                <Link
                  href={href}
                  className="focus-ring inline-block rounded-md py-1 text-muted-ink hover:text-primary"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
