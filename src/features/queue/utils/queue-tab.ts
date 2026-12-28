import type { QueueRecord } from '@/features/queue/api/queue';
import { BookingStatus } from '@/types';

/** Steps where the visit is on hold for tests: ordered, being done, or back with results. */
const TEST_STEPS = ['SERVICES_ORDERED', 'AWAITING_RESULTS', 'RESULTS_READY'];

/** Tab of the doctor's queue an item belongs to. Each item has exactly one. */
export function getQueueTab({ booking, isVisitServiceOrder }: Pick<QueueRecord, 'booking' | 'isVisitServiceOrder'>) {
  if (isVisitServiceOrder) return booking.status === BookingStatus.IN_PROGRESS ? 'IN_EXAM' : booking.status;
  if (booking.status === BookingStatus.AWAITING_RESULTS) return 'WAITING_RESULTS';
  if (booking.status !== BookingStatus.IN_PROGRESS) return booking.status;

  return TEST_STEPS.includes(booking.medicalRecord?.visitStep ?? '') ? 'WAITING_RESULTS' : 'IN_EXAM';
}
