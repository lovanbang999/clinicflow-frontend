import type { WorkspaceQueueItem } from '@/features/billing/api/billing';

/** Still something to collect, also for tests that were ordered but not invoiced yet. */
export function hasPaymentDue(item: Pick<WorkspaceQueueItem, 'pendingAmount' | 'unbilledOrderCount'>): boolean {
  return item.pendingAmount > 0 || item.unbilledOrderCount > 0;
}
