import { getLocale } from 'next-intl/server';
import { NotFoundContent } from '@/layouts/public/NotFoundContent';
import { PublicLayout } from '@/layouts/public/PublicLayout';

export default async function NotFound() {
  return (
    <PublicLayout locale={await getLocale()}>
      <NotFoundContent />
    </PublicLayout>
  );
}
