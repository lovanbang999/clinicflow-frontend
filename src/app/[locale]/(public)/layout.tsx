import type { Locale } from 'next-intl';
import { PublicLayout } from '@/layouts/public/PublicLayout';

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function Layout({ children, params }: LayoutProps) {
  const { locale } = await params;
  return <PublicLayout locale={locale as Locale}>{children}</PublicLayout>;
}
