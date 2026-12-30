import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { DiscountReason } from '@/types';

export interface Overview {
  at: string;
  collected: number;
  due: number;
  here: number;
  finished: number;
  stations: {
    station: 'WAITING_VITALS' | 'WAITING_DOCTOR' | 'DIAGNOSTICS' | 'AWAITING_CONCLUSION' | 'CHECKOUT';
    count: number;
    minutes: number;
  }[];
  doctors: {
    id: string;
    fullName: string;
    specialties: string[];
    worksToday: boolean;
    collected: number;
    waiting: number;
    seen: number;
  }[];
  discounts: {
    visitId: string;
    visitCode: string;
    reasonCode: DiscountReason | null;
    givenBy?: string;
    saved: number;
    percent: number;
  }[];
  lowStock: { id: string; genericName: string; concentration: string | null; defaultUnit: string; left: number }[];
}

export interface Period {
  from: string;
  to: string;
}

export interface Sums {
  visits: number;
  consultation: number;
  services: number;
  medicine: number;
  other: number;
  discount: number;
  refunded: number;
  net: number;
}

export type ChargeKind = 'CONSULTATION' | 'SERVICE' | 'PROCEDURE' | 'MEDICINE' | 'OTHER';

export interface Report extends Period {
  total: Sums & { lines: number };
  chart: { by: 'day' | 'month'; points: { key: string; net: number; visits: number }[] };
  days: (Sums & { key: string })[];
  months: (Sums & { key: string })[];
  doctors: {
    doctorId: string | null;
    doctorName: string | null;
    without: 'MEDICINE' | 'OTHER' | null;
    visits: number;
    consultation: number;
    services: number;
    net: number;
  }[];
  services: {
    kind: ChargeKind;
    serviceId: string | null;
    serviceName: string | null;
    count: number;
    discount: number;
    net: number;
  }[];
  methods: { method: 'CASH' | 'BANK_TRANSFER' | 'CARD'; count: number; net: number }[];
  before: (Period & { net: number; visits: number }) | null;
}

export const managementApi = {
  overview: () => dataOf<Overview>(apiClient.get('management/overview')),
  report: (period: Period) => dataOf<Report>(apiClient.get('management/reports', { params: period })),
  reportFile: async (period: Period) =>
    (await apiClient.get<Blob>('management/reports/file', { params: period, responseType: 'blob' })).data,
};
