import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { WithTranslations } from './translations';

export interface Parameter {
  code?: string;
  name: string;
  nameEn?: string | null;
  unit: string;
  /** Decimals come as text. */
  low?: number | string | null;
  high?: number | string | null;
}

export interface PricedService extends WithTranslations {
  name: string;
  description: string | null;
  preparationNotes: string | null;
  price: number;
  durationMinutes: number;
  performerType: 'TECHNICIAN' | 'DOCTOR';
  fastingHours: number;
  bookableOnline: boolean;
  radiation: boolean;
  needsSample: boolean;
  isProcedure: boolean;
  invasive: boolean;
  usesMedicine: boolean;
  observeMinutes: number;
  isActive: boolean;
  categoryId: string | null;
  category: { id: string; name: string } | null;
  parameters: Parameter[];
}

export type ServiceInput = Partial<
  Omit<PricedService, 'id' | 'translations' | 'category' | 'parameters' | 'description' | 'preparationNotes' | 'categoryId'>
> & {
  description?: string;
  preparationNotes?: string;
  categoryId?: string;
  parameters?: { code?: string; name: string; nameEn?: string; unit: string; low?: number; high?: number }[];
};

export interface PricedMedicine extends WithTranslations {
  code: string;
  genericName: string;
  brandName: string | null;
  concentration: string | null;
  dosageForm: string | null;
  defaultUnit: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  /** Supplements stay in the list, but no doctor can prescribe them. */
  kind: 'DRUG' | 'SUPPLEMENT';
  registrationNumber: string | null;
  ingredients: string | null;
  usage: string | null;
  uses: string | null;
  warnings: string | null;
  hasInteractionData: boolean;
}

export interface MedicineInput {
  genericName?: string;
  concentration?: string;
  dosageForm?: string;
  defaultUnit?: string;
  price?: number;
  kind?: PricedMedicine['kind'];
  registrationNumber?: string;
  ingredients?: string;
  usage?: string;
  uses?: string;
  warnings?: string;
  isActive?: boolean;
}

export interface PricedDoctor {
  id: string;
  fullName: string;
  licenseNumber: string | null;
  specialties: string[];
  room: { id: string; name: string } | null;
  price: number | null;
  hasHours: boolean;
}

export type PricedKind = 'SERVICE' | 'MEDICINE' | 'CONSULTATION';

export interface PriceHistory {
  price: number | null;
  changes: {
    id: string;
    price: number;
    previousPrice: number | null;
    effectiveFrom: string;
    /** Null while its day has not come. */
    appliedAt: string | null;
    createdBy: string | null;
  }[];
}

export interface MedicinePage {
  medicines: PricedMedicine[];
  pagination: { total: number; page: number; totalPages: number };
}

export const priceListApi = {
  services: () => dataOf<PricedService[]>(apiClient.get('price-list/services')),
  addService: (input: ServiceInput) => dataOf<PricedService>(apiClient.post('price-list/services', input)),
  changeService: (id: string, input: ServiceInput) =>
    dataOf<PricedService>(apiClient.patch(`price-list/services/${id}`, input)),

  medicines: (params: { search?: string; page: number }) =>
    dataOf<MedicinePage>(apiClient.get('price-list/medicines', { params })),
  addMedicine: (input: MedicineInput) => dataOf<PricedMedicine>(apiClient.post('price-list/medicines', input)),
  changeMedicine: (id: string, input: MedicineInput) =>
    dataOf<PricedMedicine>(apiClient.patch(`price-list/medicines/${id}`, input)),

  doctors: () => dataOf<PricedDoctor[]>(apiClient.get('price-list/doctors')),

  history: (kind: PricedKind, id: string) =>
    dataOf<PriceHistory>(apiClient.get(`price-list/prices/${kind}/${id}`)),
  setPrice: (input: { kind: PricedKind; refId: string; price: number; effectiveFrom?: string }) =>
    dataOf<PriceHistory>(apiClient.post('price-list/prices', input)),
  cancelPrice: (id: string) => dataOf<PriceHistory>(apiClient.delete(`price-list/prices/${id}`)),
};
