import { apiClient } from '@/lib/api/client';
import { Service, ApiResponse } from '@/types';

export const servicesApi = {
  // Get all services
  getAll: async (params?: {
    isActive?: boolean;
    search?: string;
    categoryType?: 'EXAMINATION' | 'LAB';
    performedBy?: 'TECHNICIAN' | 'DOCTOR';
  }): Promise<Service[]> => {
    const response = await apiClient.get<ApiResponse<Service[]>>('/services', {
      params,
    });
    return response.data.data || [];
  },
};
