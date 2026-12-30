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

  // Get service by ID
  getById: async (id: string): Promise<Service> => {
    const response = await apiClient.get<ApiResponse<Service>>(`/services/${id}`);
    if (!response.data.data) {
      throw new Error('Service not found');
    }
    return response.data.data;
  },
};
