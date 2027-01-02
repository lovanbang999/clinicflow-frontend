import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { POLICIES, type Policy } from '@/features/public-site/pages/PolicyPage';
import type { AppMessages } from '@/i18n/messages';
import { createPageMetadata } from '@/lib/seo/metadata';
import { BRAND_NAME } from '@/lib/seo/site';

export interface PolicyProps {
  params: Promise<{ locale: string }>;
}

/** Whole documents are not formatted text by text, so the name is filled in here. */
export async function policyTexts({ params }: PolicyProps): Promise<AppMessages['legal']> {
  const { locale } = await params;
  const { legal } = await getMessages({ locale: locale as Locale });
  return JSON.parse(JSON.stringify(legal).replaceAll('{brand}', BRAND_NAME));
}

export const policyMetadata =
  (policy: Policy) =>
  async (props: PolicyProps): Promise<Metadata> => {
    const { locale } = await props.params;
    const { title, intro } = (await policyTexts(props))[policy];
    const { path } = POLICIES.find(({ key }) => key === policy)!;
    return createPageMetadata({ locale, path, title, description: intro });
  };
