import type { PublicClinic } from '@/lib/api/public-data';
import { BRAND_NAME, getAbsoluteUrl } from '@/lib/seo/site';

export type JsonLdObject = Record<string, unknown>;

/** Each function returns nothing when the address of the site is not known. */
const thing = (locale: string, path: string, data: JsonLdObject): JsonLdObject | undefined => {
  const url = getAbsoluteUrl(locale, path);
  return url ? { '@context': 'https://schema.org', ...data, url } : undefined;
};

const clinicId = (locale: string) => `${getAbsoluteUrl(locale, '/')}#clinic`;

export const webSiteJsonLd = (locale: string) =>
  thing(locale, '/', { '@type': 'WebSite', name: BRAND_NAME, inLanguage: locale });

export const clinicJsonLd = (locale: string, clinic: PublicClinic) =>
  thing(locale, '/', {
    '@type': 'MedicalClinic',
    '@id': clinicId(locale),
    name: clinic.name,
    address: clinic.address && { '@type': 'PostalAddress', streetAddress: clinic.address, addressCountry: 'VN' },
    telephone: clinic.phone,
    email: clinic.email,
    currenciesAccepted: 'VND',
    openingHoursSpecification: clinic.openDays && {
      '@type': 'OpeningHoursSpecification',
      // "Monday", as schema.org spells it
      dayOfWeek: clinic.openDays.map((day) => day[0] + day.slice(1).toLowerCase()),
      opens: clinic.openTime,
      closes: clinic.closeTime,
    },
  });

export const doctorJsonLd = (
  locale: string,
  doctor: { id: string; fullName: string; specialties: string[] },
) =>
  thing(locale, `/doctors/${doctor.id}`, {
    '@type': 'Physician',
    name: doctor.fullName,
    knowsAbout: doctor.specialties,
    parentOrganization: { '@id': clinicId(locale) },
  });

export const serviceJsonLd = (
  locale: string,
  service: { id: string; name: string; description?: string | null; price: number },
) =>
  thing(locale, `/services/${service.id}`, {
    '@type': 'Service',
    name: service.name,
    description: service.description ?? undefined,
    provider: { '@id': clinicId(locale) },
    offers: { '@type': 'Offer', price: service.price, priceCurrency: 'VND' },
  });

export const breadcrumbJsonLd = (locale: string, steps: { name: string; path: string }[]) =>
  thing(locale, steps.at(-1)?.path ?? '/', {
    '@type': 'BreadcrumbList',
    itemListElement: steps.map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: getAbsoluteUrl(locale, path),
    })),
  });
