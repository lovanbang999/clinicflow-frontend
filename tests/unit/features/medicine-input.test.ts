import { describe, expect, it } from 'vitest';
import { proposeQuantity, toMedicineInput } from '@/features/consultation/utils/medicine';
import type { PrescribedMedicine } from '@/types';

describe('a prescribed medicine', () => {
  it('keeps its place in the catalogue when the prescription is saved again', () => {
    const item = { medicineId: 'm-1', medicineName: 'Paracetamol 500mg', dosage: '1', quantity: 10 };
    expect(toMedicineInput(item as PrescribedMedicine)).toMatchObject({ medicineId: 'm-1', quantity: 10 });
  });

  it('proposes how many to hand out', () => {
    expect(proposeQuantity('1 viên', 'TWICE_DAILY', 5)).toBe(10);
    expect(proposeQuantity('0,5 viên', 'THREE_DAILY', 3)).toBe(5);
    expect(proposeQuantity('một viên', 'TWICE_DAILY', 5)).toBeNull();
    expect(proposeQuantity('1 viên', undefined, 5)).toBeNull();
  });
});
