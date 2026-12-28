'use client';

import {
  adminServicesApi,
  type AdminService,
  type ServiceFiltersQuery,
  type AdminCreateServiceDto,
  type AdminUpdateServiceDto,
} from '@/features/services/api/admin-services';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useApiResource } from '@/hooks/useApiResource';

const getServicesPage = async (filters?: ServiceFiltersQuery) => {
  const { services, pagination } = await adminServicesApi.getServices(filters);
  return { items: services, pagination };
};

// Stats are non-critical, so failures stay silent in the UI.
const STATS_OPTIONS = { showErrorToast: false };

export const useAdminServices = () => {
  const {
    items: services,
    pagination,
    isLoading: loadingList,
    fetchList: fetchServices,
    execute,
  } = usePaginatedList(getServicesPage, 'fetchServicesApiError');
  const {
    data: stats,
    isLoading: loadingStats,
    fetchData: fetchStats,
  } = useApiResource(adminServicesApi.getStatistics, STATS_OPTIONS);

  // Create
  const createService = async (
    dto: AdminCreateServiceDto,
  ): Promise<AdminService | undefined> => {
    return execute(
      () => adminServicesApi.createService(dto),
      {
        onSuccessMsg: 'createServiceApiSuccess',
        errorFallbackMsg: 'createServiceApiError'
      }
    );
  };

  // Update
  const updateService = async (
    id: string,
    dto: AdminUpdateServiceDto,
  ): Promise<AdminService | undefined> => {
    return execute(
      () => adminServicesApi.updateService(id, dto),
      {
        onSuccessMsg: 'updateServiceApiSuccess',
        errorFallbackMsg: 'updateServiceApiError'
      }
    );
  };

  // Delete
  const deleteService = async (id: string): Promise<void> => {
    await execute(
      () => adminServicesApi.deleteService(id),
      {
        onSuccessMsg: 'deleteServiceApiSuccess',
        errorFallbackMsg: 'deleteServiceApiError'
      }
    );
  };

  // Restore
  const restoreService = async (id: string): Promise<AdminService | undefined> => {
    return execute(
      () => adminServicesApi.restoreService(id),
      {
        onSuccessMsg: 'restoreServiceApiSuccess',
        errorFallbackMsg: 'restoreServiceApiError'
      }
    );
  };

  return {
    // State
    services,
    pagination,
    loadingList,
    stats,
    loadingStats,
    // Actions
    fetchServices,
    fetchStats,
    createService,
    updateService,
    deleteService,
    restoreService,
  };
};
