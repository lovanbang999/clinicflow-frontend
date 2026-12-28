'use client';

import { useCallback } from 'react';
import { adminPatientsApi } from '@/features/patients/api/admin-patients';
import {
  PatientSearchQuery,
  AdminCreatePatientDto,
  AdminUpdatePatientDto,
} from '@/types';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useApiResource } from '@/hooks/useApiResource';
import { downloadBlob, getExportDateStamp } from '@/lib/utils/download';

const getPatientsPage = async (filters: PatientSearchQuery) => {
  const { data: items, meta: pagination } = await adminPatientsApi.getPatients(filters);
  return { items, pagination };
};

const STATS_OPTIONS = { errorFallbackMsg: 'fetchPatientStatsError' };

export const useAdminPatients = () => {
  const {
    items: patients,
    pagination,
    isLoading: loadingList,
    fetchList: fetchPatients,
    execute,
  } = usePaginatedList(getPatientsPage, 'fetchPatientsError');
  const {
    data: kpiData,
    isLoading: loadingKpi,
    fetchData: fetchStats,
  } = useApiResource(adminPatientsApi.getStats, STATS_OPTIONS);

  // Mutations

  const createPatient = async (data: AdminCreatePatientDto) => {
    return execute(
      () => adminPatientsApi.createPatient(data),
      {
        onSuccessMsg: 'createPatientSuccess',
        errorFallbackMsg: 'createPatientError'
      }
    );
  };

  const updatePatient = async (id: string, data: AdminUpdatePatientDto) => {
    return execute(
      () => adminPatientsApi.updatePatient(id, data),
      {
        onSuccessMsg: 'updatePatientSuccess',
        errorFallbackMsg: 'updatePatientError'
      }
    );
  };

  const exportPatients = useCallback(async (query: PatientSearchQuery) => {
    await execute(
      async () => {
        const blob = await adminPatientsApi.exportPatients(query);
        downloadBlob(blob, `smartclinic_patients_${getExportDateStamp()}.xlsx`);
      },
      {
        onSuccessMsg: 'exportPatientsSuccess',
        errorFallbackMsg: 'exportPatientsError'
      }
    );
  }, [execute]);

  return {
    // List
    patients,
    pagination,
    loadingList,
    fetchPatients,
    // KPI
    kpiData,
    loadingKpi,
    fetchStats,
    // Mutations
    createPatient,
    updatePatient,
    exportPatients,
  };
};
