'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CircleNotchIcon } from '@phosphor-icons/react';
import { useDialogTarget } from '@/hooks/useDialogTarget';
import { useSearchPagination } from '@/hooks/useSearchPagination';
import { useToggleSet } from '@/hooks/useToggleSet';
import { DEFAULT_PAGE_SIZE } from '@/lib/utils/pagination';
import { useAdminPatients } from '@/features/patients/hooks/useAdminPatients';
import { PatientKpiCards } from '@/features/patients/components/admin/PatientKpiCards';
import { PatientFilters } from '@/features/patients/components/admin/PatientFilters';
import { PatientTable } from '@/features/patients/components/admin/PatientTable';
import { PatientPagination } from '@/features/patients/components/admin/PatientPagination';
import { PatientQuickViewDrawer } from '@/features/patients/components/admin/PatientQuickViewDrawer';
import { PatientAddModal } from '@/features/patients/components/admin/PatientAddModal';
import { PatientEditModal } from '@/features/patients/components/admin/PatientEditModal';
import type {
  PatientGender,
  PatientStatus,
  BloodType,
} from '@/features/patients/components/admin/types';
import type { PatientRow } from '@/features/patients/components/admin/PatientTable';
import { DoctorPatientDrawer } from '@/features/medical-records/components/DoctorPatientDrawer';

/** Multi-select filters are sent to the API as comma-separated values. */
const toQueryValue = (values: Set<string>) =>
  values.size > 0 ? [...values].join(',') : undefined;

export default function AdminPatientsPage() {
  const { search, debouncedSearch, setSearch, page, setPage, resetPage } = useSearchPagination();

  const quickView = useDialogTarget<PatientRow>();
  const recordDrawer = useDialogTarget<PatientRow>();
  const editDialog = useDialogTarget<string>();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const genders = useToggleSet<PatientGender>();
  const statuses = useToggleSet<PatientStatus>();
  const bloodTypes = useToggleSet<BloodType>();

  const {
    patients,
    pagination,
    loadingList,
    fetchPatients,
    kpiData,
    loadingKpi,
    fetchStats,
    createPatient,
    updatePatient,
    exportPatients,
  } = useAdminPatients();

  // Fetch KPI stats once on mount
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const filters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      gender: toQueryValue(genders.values),
      status: toQueryValue(statuses.values),
      bloodType: toQueryValue(bloodTypes.values),
    }),
    [debouncedSearch, genders.values, statuses.values, bloodTypes.values],
  );

  const loadPatients = useCallback(
    (targetPage: number) =>
      fetchPatients({ ...filters, page: targetPage, limit: DEFAULT_PAGE_SIZE }),
    [fetchPatients, filters],
  );

  useEffect(() => {
    loadPatients(page);
  }, [loadPatients, page]);

  // Changing a filter returns to page 1 so results stay consistent
  const withPageReset =
    <T,>(toggle: (value: T) => void) =>
    (value: T) => {
      resetPage();
      toggle(value);
    };

  const clearFilters = () => {
    resetPage();
    genders.clear();
    statuses.clear();
    bloodTypes.clear();
  };

  return (
    <div className="p-8 space-y-8">
      {/* KPI Cards */}
      <PatientKpiCards data={kpiData} loading={loadingKpi} />

      {/* Patient Records Table */}
      <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm overflow-hidden flex flex-col relative min-h-100">
        {loadingList && (
          <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center backdrop-blur-[1px]">
            <CircleNotchIcon size={32} className="text-[#1392ec] animate-spin" />
          </div>
        )}

        <PatientFilters
          search={search}
          onSearchChange={setSearch}
          selectedGenders={genders.values}
          selectedStatuses={statuses.values}
          selectedBloodTypes={bloodTypes.values}
          onToggleGender={withPageReset(genders.toggle)}
          onToggleStatus={withPageReset(statuses.toggle)}
          onToggleBloodType={withPageReset(bloodTypes.toggle)}
          onClearFilters={clearFilters}
          onAddPatient={() => setIsAddModalOpen(true)}
          onExport={() => exportPatients(filters)}
        />

        <PatientTable
          patients={patients}
          loading={loadingList}
          onViewProfile={quickView.open}
          onMedicalHistory={recordDrawer.open}
          onEdit={(patient) => editDialog.open(patient.id)}
        />

        <PatientPagination
          page={page}
          limit={DEFAULT_PAGE_SIZE}
          totalItems={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      <PatientQuickViewDrawer
        open={quickView.isOpen}
        onClose={quickView.close}
        patient={quickView.target}
      />

      <DoctorPatientDrawer
        patient={recordDrawer.target}
        open={recordDrawer.isOpen}
        onOpenChange={recordDrawer.setIsOpen}
      />

      <PatientAddModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (data) => {
          await createPatient(data);
          loadPatients(1); // the new patient is on the first page
          setPage(1);
        }}
      />

      <PatientEditModal
        open={editDialog.isOpen}
        patientId={editDialog.target}
        onClose={editDialog.close}
        onSubmit={async (id, data) => {
          await updatePatient(id, data);
          loadPatients(page);
        }}
      />
    </div>
  );
}
