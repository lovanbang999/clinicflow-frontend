import type { MedicineInput } from '@/features/visits/api/visits';
import type { PrescribedMedicine } from '@/types';

export const toMedicineInput = (item: PrescribedMedicine): MedicineInput => ({
  medicineId: item.medicineId ?? undefined,
  medicineName: item.medicineName,
  dosage: item.dosage,
  frequency: item.frequency,
  routeCode: item.routeCode ?? undefined,
  frequencyCode: item.frequencyCode ?? undefined,
  timingCode: item.timingCode ?? undefined,
  durationDays: item.durationDays ?? undefined,
  quantity: item.quantity,
  unit: item.unit,
  instructions: item.instructions ?? undefined,
  allergyReason: item.allergyReason ?? undefined,
  interactionReason: item.interactionReason ?? undefined,
});

const TIMES_A_DAY: Record<string, number> = {
  ONCE_DAILY: 1,
  TWICE_DAILY: 2,
  THREE_DAILY: 3,
  FOUR_DAILY: 4,
  EVERY_4H: 6,
  EVERY_6H: 4,
  EVERY_8H: 3,
  EVERY_12H: 2,
};

/** "1 tablet", twice a day, 5 days: 10. A proposal, the doctor may change it. */
export function proposeQuantity(dosage: string, frequencyCode: string | undefined, days: number): number | null {
  const each = Number(/^\s*(\d+(?:[.,]\d+)?)/.exec(dosage)?.[1]?.replace(',', '.'));
  const times = TIMES_A_DAY[frequencyCode ?? ''];
  return each > 0 && times && days > 0 ? Math.ceil(each * times * days) : null;
}
