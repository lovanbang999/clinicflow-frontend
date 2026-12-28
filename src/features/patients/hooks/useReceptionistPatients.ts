'use client';

import { 
  usersApi, 
  PatientFilters, 
  RegisterPatientDto,
  CreateGuestPatientDto
} from '@/features/users/api/users';
import { User } from '@/types';
import { useApiHandler } from '@/hooks/useApiHandler';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useApiResource } from '@/hooks/useApiResource';

const getPatientsPage = async (filters: PatientFilters) => {
  const { users, pagination } = await usersApi.getReceptionistPatients(filters);
  return { items: users, pagination };
};

export const useReceptionistPatients = () => {
  const {
    items: patients,
    pagination,
    isLoading: loadingList,
    fetchList: fetchPatients,
  } = usePaginatedList(getPatientsPage, 'fetchPatientsListError');
  const {
    data: stats,
    isLoading: loadingStats,
    fetchData: fetchStats,
  } = useApiResource(usersApi.getReceptionistPatientsStats);
  const { execute: executeAction } = useApiHandler();

  const updatePatient = async (id: string, data: Partial<User & { 
    bloodType?: string; 
    nationalId?: string; 
    insuranceNumber?: string;
    insuranceProvider?: string;
    insuranceExpiry?: string;
    allergies?: string;
    chronicConditions?: string;
    familyHistory?: string;
  }>) => {
    return executeAction(
      () => usersApi.updatePatientProfile(id, data),
      {
        onSuccessMsg: 'updatePatientInfoSuccess',
        errorFallbackMsg: 'updateFailedError'
      }
    );
  };

  const registerPatient = async (data: RegisterPatientDto): Promise<(User & { tempPassword?: string }) | undefined> => {
    return executeAction(
      () => usersApi.registerPatient(data),
      {
        onSuccessMsg: 'registerPatientSuccess',
        errorFallbackMsg: 'registrationFailedError'
      }
    );
  };

  const createGuestPatient = async (data: CreateGuestPatientDto) => {
    return executeAction(
      () => usersApi.createGuestPatient(data),
      {
        onSuccessMsg: 'createWalkInPatientSuccess',
        errorFallbackMsg: 'createProfileFailedError'
      }
    );
  };

  return {
    patients,
    pagination,
    loadingList,
    stats,
    loadingStats,
    fetchPatients,
    fetchStats,
    updatePatient,
    registerPatient,
    createGuestPatient,
  };
};
