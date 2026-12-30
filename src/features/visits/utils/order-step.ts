import type { StatusTexts } from '@/components/clinic/status';
import type { VisitOrder } from '@/types';

type StepOf = Pick<VisitOrder, 'progress'> & Partial<Pick<VisitOrder, 'sentOutTo'>> & { isPaid?: boolean };

/** The one word for an order, for the badge `domain.status.progress.*`. */
export function orderStep({ progress, sentOutTo, isPaid }: StepOf): keyof StatusTexts['progress'] {
  if (progress === 'ORDERED' && isPaid === false) return 'UNPAID';
  if (sentOutTo && (progress === 'ORDERED' || progress === 'IN_PROGRESS')) return 'SENT_OUT';
  return progress;
}
