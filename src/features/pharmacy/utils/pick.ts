import type { UsableBatch } from '@/features/visits/api/boards';
import type { PrescribedMedicine } from '@/types';

export interface Pick {
  item: PrescribedMedicine;
  /** From which boxes, the first to expire first. The backend books the same way. */
  from: { batch: UsableBatch; quantity: number }[];
  inStock: number;
  isShort: boolean;
}

/** Which boxes to open for a prescription. Two lines may want the same medicine. */
export function pickFor(items: readonly PrescribedMedicine[], batches: readonly UsableBatch[]): Pick[] {
  const left = new Map(batches.map(({ id, quantity }) => [id, quantity]));
  return items.map((item) => {
    const own = batches.filter(({ medicineId }) => medicineId === item.medicineId);
    const inStock = own.reduce((sum, { id }) => sum + (left.get(id) ?? 0), 0);
    let need = item.quantity;
    const from = own.flatMap((batch) => {
      const quantity = Math.min(need, left.get(batch.id) ?? 0);
      if (!quantity) return [];
      need -= quantity;
      left.set(batch.id, (left.get(batch.id) ?? 0) - quantity);
      return [{ batch, quantity }];
    });
    return { item, from, inStock, isShort: need > 0 };
  });
}
