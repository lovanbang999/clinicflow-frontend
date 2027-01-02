import { apiClient } from '@/lib/api/client';
import type { DoctorPatientSummary, PaginationMeta } from '@/types';

export const myPatientsApi = {
  /** Everybody the signed-in doctor has seen, one row each. */
  list: async (params?: {
    search?: string;
    limit?: number;
    page?: number;
  }): Promise<{ patients: DoctorPatientSummary[]; pagination: PaginationMeta }> => {
    const response = await apiClient.get<{
      data: { patients: DoctorPatientSummary[]; pagination: PaginationMeta };
    }>('/bookings/doctor/my-patients', { params });
    return response.data.data;
  },
};
