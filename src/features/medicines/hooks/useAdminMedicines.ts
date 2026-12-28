'use client';

import {
  adminMedicinesApi,
  type AdminMedicine,
  type MedicineFiltersQuery,
  type AdminCreateMedicineDto,
  type AdminUpdateMedicineDto,
} from '@/features/medicines/api/admin-medicines';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useApiResource } from '@/hooks/useApiResource';

const getMedicinesPage = async (filters?: MedicineFiltersQuery) => {
  const { medicines, pagination } = await adminMedicinesApi.getMedicines(filters);
  return { items: medicines, pagination };
};

// Stats are non-critical, so failures stay silent in the UI.
const STATS_OPTIONS = { showErrorToast: false };

export const useAdminMedicines = () => {
  const {
    items: medicines,
    pagination,
    isLoading: loadingList,
    fetchList: fetchMedicines,
    execute,
  } = usePaginatedList(getMedicinesPage, 'fetchMedicinesApiError');
  const {
    data: stats,
    isLoading: loadingStats,
    fetchData: fetchStats,
  } = useApiResource(adminMedicinesApi.getStatistics, STATS_OPTIONS);

  // Create
  const createMedicine = async (
    dto: AdminCreateMedicineDto,
  ): Promise<AdminMedicine | undefined> => {
    return execute(() => adminMedicinesApi.createMedicine(dto), {
      onSuccessMsg: 'createMedicineApiSuccess',
      errorFallbackMsg: 'createMedicineApiError',
    });
  };

  // Update
  const updateMedicine = async (
    id: string,
    dto: AdminUpdateMedicineDto,
  ): Promise<AdminMedicine | undefined> => {
    return execute(() => adminMedicinesApi.updateMedicine(id, dto), {
      onSuccessMsg: 'updateMedicineApiSuccess',
      errorFallbackMsg: 'updateMedicineApiError',
    });
  };

  // Delete
  const deleteMedicine = async (id: string): Promise<void> => {
    await execute(() => adminMedicinesApi.deleteMedicine(id), {
      onSuccessMsg: 'deleteMedicineApiSuccess',
      errorFallbackMsg: 'deleteMedicineApiError',
    });
  };

  // Restore
  const restoreMedicine = async (
    id: string,
  ): Promise<AdminMedicine | undefined> => {
    return execute(() => adminMedicinesApi.restoreMedicine(id), {
      onSuccessMsg: 'restoreMedicineApiSuccess',
      errorFallbackMsg: 'restoreMedicineApiError',
    });
  };

  return {
    // State
    medicines,
    pagination,
    loadingList,
    stats,
    loadingStats,
    // Actions
    fetchMedicines,
    fetchStats,
    createMedicine,
    updateMedicine,
    deleteMedicine,
    restoreMedicine,
  };
};
