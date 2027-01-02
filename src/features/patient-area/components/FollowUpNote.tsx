'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/core/Button';
import { useFormat } from '@/hooks/useFormat';
import { Link } from '@/i18n/navigation';
import type { FollowUp } from '../api/types';

/** Come back around this day. Without `followUp` it is booked or done already. */
export function FollowUpNote({
  date,
  note,
  followUp,
}: {
  date: string;
  note: string | null;
  followUp: FollowUp | undefined;
}) {
  const t = useTranslations('portalBooking.followUp');
  const format = useFormat();
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-soft px-4 py-3.5 text-primary">
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-semibold">{t('around', { date: format.date(date) })}</p>
        {note && <p className="text-sm">{note}</p>}
        {followUp ? (
          followUp.price !== null &&
          followUp.priceUntil && (
            <p className="text-sm">
              {followUp.price
                ? t('price', {
                    price: format.money(followUp.price),
                    date: format.date(followUp.priceUntil),
                  })
                : t('free', { date: format.date(followUp.priceUntil) })}
            </p>
          )
        ) : (
          <p className="text-sm">{t('settled')}</p>
        )}
      </div>
      {followUp && (
        <Button asChild size="sm">
          <Link href={`/patient/book?followUp=${followUp.visitId}`}>{t('book')}</Link>
        </Button>
      )}
    </div>
  );
}
