import type { useTranslations } from 'next-intl';
import type { Invoice } from '@/features/billing/api/billing';

type InvoiceItem = Invoice['items'][number];
type Translate = ReturnType<typeof useTranslations<'receptionistBilling'>>;

/** Where the patient has to go for an item of the invoice, as printed on the ticket. */
export function getTicketRoom(item: InvoiceItem, consultationRoom: string | undefined, t: Translate): string {
  const numbered = (number: string) => t('ticketRooms.numbered', { number });

  if (item.labOrder) {
    const category = item.labOrder.service?.category;
    if (category?.code === 'CAT_XETNGHIEM') return numbered('02');
    if (category?.code === 'CAT_CDHA') return numbered('03');
    return category?.name?.toUpperCase() || t('ticketRooms.technical');
  }

  return consultationRoom?.toUpperCase() || numbered('01');
}
