'use client';

import {
  adminDoctorsApi,
  type AdminCreateDoctorDto,
  type AdminUpdateDoctorProfileDto,
  type DoctorFiltersQuery,
} from '@/features/doctors/api/admin-doctors';
import { BackendUser } from '@/types';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useApiResource } from '@/hooks/useApiResource';

const getDoctorsPage = async (filters: DoctorFiltersQuery) => {
  const { users, pagination } = await adminDoctorsApi.getDoctors(filters);
  return { items: users, pagination };
};

const STATS_OPTIONS = { errorFallbackMsg: 'fetchDoctorStatsError' };

export const useAdminDoctors = () => {
  const {
    items: doctors,
    pagination,
    isLoading: loadingList,
    fetchList: fetchDoctors,
    execute,
  } = usePaginatedList(getDoctorsPage, 'fetchDoctorsError');
  const {
    data: stats,
    isLoading: loadingStats,
    fetchData: fetchStats,
  } = useApiResource(adminDoctorsApi.getStatistics, STATS_OPTIONS);

  const createDoctor = async (data: AdminCreateDoctorDto): Promise<BackendUser | undefined> => {
    return execute(
      () => adminDoctorsApi.createDoctor(data),
      {
        onSuccessMsg: 'createDoctorSuccess',
        errorFallbackMsg: 'createDoctorError'
      }
    );
  };

  const updateDoctorProfile = async (
    id: string,
    profileData: AdminUpdateDoctorProfileDto,
    userData?: { fullName?: string; email?: string; phone?: string; isActive?: boolean },
  ): Promise<void> => {
    await execute(
      async () => {
        const tasks: Promise<unknown>[] = [adminDoctorsApi.updateDoctorProfile(id, profileData)];
        if (userData && Object.keys(userData).length > 0) {
          tasks.push(adminDoctorsApi.updateDoctorUser(id, userData));
        }
        await Promise.all(tasks);
      },
      {
        onSuccessMsg: 'updateDoctorSuccess',
        errorFallbackMsg: 'updateDoctorError'
      }
    );
  };

  const toggleDoctorStatus = async (id: string, isActive: boolean): Promise<void> => {
    await execute(
      () => adminDoctorsApi.toggleStatus(id, { isActive }),
      {
        onSuccessMsg: isActive ? 'Doctor reinstated successfully' : 'Doctor suspended successfully',
        errorFallbackMsg: 'updateDoctorStatusError'
      }
    );
  };

  const deleteDoctor = async (id: string): Promise<void> => {
    await execute(
      () => adminDoctorsApi.deleteDoctor(id),
      {
        onSuccessMsg: 'deleteDoctorSuccess',
        errorFallbackMsg: 'deleteDoctorError'
      }
    );
  };

  return {
    doctors,
    pagination,
    loadingList,
    fetchDoctors,
    stats,
    loadingStats,
    fetchStats,
    createDoctor,
    updateDoctorProfile,
    toggleDoctorStatus,
    deleteDoctor,
  };
};
