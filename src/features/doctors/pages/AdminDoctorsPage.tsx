'use client';

import {
  type DoctorStatus,
  type Specialty,
  type Doctor,
} from '@/features/doctors/components/admin/types';
import { useState, useRef, useCallback, useEffect } from 'react';
import { DoctorStatCards } from '@/features/doctors/components/admin/DoctorStatCards';
import { DoctorTable } from '@/features/doctors/components/admin/DoctorTable';
import { AddDoctorDialog } from '@/features/doctors/components/admin/AddDoctorDialog';
import { EditDoctorDialog } from '@/features/doctors/components/admin/EditDoctorDialog';
import { DeleteDoctorDialog } from '@/features/doctors/components/admin/DeleteDoctorDialog';
import { DoctorMoreMenu } from '@/features/doctors/components/admin/DoctorMoreMenu';
import { BackendUser } from '@/types';
import { useAdminDoctors } from '@/features/doctors/hooks/useAdminDoctors';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { DoctorDetailSheet } from '@/features/doctors/components/admin/DoctorDetailSheet';
import { SuspendDoctorDialog } from '@/features/doctors/components/admin/SuspendDoctorDialog';
import { useDialogTarget } from '@/hooks/useDialogTarget';
import { useSearchPagination } from '@/hooks/useSearchPagination';
import { useToggleSet } from '@/hooks/useToggleSet';
import { MissingTranslations } from '@/features/catalogue/components/MissingTranslations';

const LIMIT = 10;

// Helper: map BackendUser → local Doctor shape for DoctorTable (mock-compatible)
function toLocalDoctor(u: BackendUser): Doctor {
  const p = u.doctorProfile;
  const specialty = (p?.specialties?.[0] ?? '') as Specialty;
  const status: DoctorStatus = u.isActive ? 'Active' : 'Inactive';
  // Check if room name exists in profile (Prisma populated type might have room object)
  const roomName = p?.room?.name || null;
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    avatar: u.avatar,
    specialty,
    experience: p?.yearsOfExperience ?? 0,
    status,
    consultationFee: p?.consultationFee != null ? Number(p.consultationFee) : 0,
    roomName,
  };
}

export default function AdminDoctorsPage() {
  const { search, debouncedSearch, setSearch, page, setPage, resetPage } = useSearchPagination(400);
  const specialties = useToggleSet<Specialty>();
  const statuses = useToggleSet<DoctorStatus>();
  const tCommon = useTranslations('common');

  // API hook
  const {
    doctors: apiBDoctors,
    pagination,
    loadingList,
    fetchDoctors,
    stats,
    loadingStats,
    fetchStats,
    toggleDoctorStatus,
  } = useAdminDoctors();

  // Whether we have real API data yet (true after first successful fetch)
  const [hasApiData, setHasApiData] = useState(false);

  const doFetch = useCallback(() => {
    fetchDoctors({ page, limit: LIMIT, search: debouncedSearch || undefined }).then(() => setHasApiData(true));
  }, [fetchDoctors, page, debouncedSearch]);

  useEffect(() => {
    doFetch();
  }, [doFetch]);

  // Fetch stats once on mount
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const [addOpen, setAddOpen] = useState(false);
  const editDialog = useDialogTarget<BackendUser>();
  const deleteDialog = useDialogTarget<BackendUser>();
  const suspendDialog = useDialogTarget<BackendUser>();
  const detailSheet = useDialogTarget<BackendUser>();
  const moreMenu = useDialogTarget<BackendUser>();
  const moreAnchor = useRef<HTMLButtonElement | null>(null);

  const toggleSpecialty = (specialty: Specialty) => {
    resetPage();
    specialties.toggle(specialty);
  };

  const toggleStatus = (status: DoctorStatus) => {
    resetPage();
    statuses.toggle(status);
  };

  const clearFilters = () => {
    resetPage();
    specialties.clear();
    statuses.clear();
  };

  // Determine what doctors to display
  // Use API data if available, fall back to mock data for initial load / dev
  const displayDoctors: Doctor[] = hasApiData
    ? (apiBDoctors ?? []).map(toLocalDoctor)
    : [];

  const filtered = displayDoctors.filter((d) => {
    const matchSpecialty = specialties.values.size === 0 || specialties.values.has(d.specialty);
    const matchStatus = statuses.values.size === 0 || statuses.values.has(d.status);
    const matchSearch =
      !search.trim() ||
      d.fullName.toLowerCase().includes(search.toLowerCase()) ||
      d.email.toLowerCase().includes(search.toLowerCase());
    return matchSpecialty && matchStatus && matchSearch;
  });

  const totalPages = hasApiData
    ? pagination.totalPages
    : Math.max(1, Math.ceil(filtered.length / LIMIT));

  const paged = hasApiData
    ? filtered  // API already paginates
    : filtered.slice((page - 1) * LIMIT, page * LIMIT);

  const totalCount = hasApiData ? pagination.total : filtered.length;

  // Dialogs need the full BackendUser, not the row shown in the table
  const findBackendUser = (doctor: Doctor): BackendUser | undefined =>
    apiBDoctors.find((u) => u.id === doctor.id);

  const handleEdit = (doctor: Doctor) => {
    const user = findBackendUser(doctor);
    if (user) editDialog.open(user);
  };

  const handleMore = (doctor: Doctor, buttonRef: React.RefObject<HTMLButtonElement | null>) => {
    const user = findBackendUser(doctor);
    if (!user) return;
    moreAnchor.current = buttonRef.current;
    moreMenu.open(user);
  };

  const handleConfirmSuspend = async (doctor: BackendUser) => {
    await toggleDoctorStatus(doctor.id, !doctor.isActive);
    suspendDialog.reset();
    doFetch();
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleViewSchedule = (_doctor: BackendUser) => {
    toast.success(tCommon('underDevelopment'));
  };

  return (
    <div className="p-8 space-y-8">
      <MissingTranslations types={['doctor']} />

      {/* Stat Cards */}
      <DoctorStatCards stats={stats} isLoading={loadingStats} />

      {/* Doctor Directory Table */}
      <DoctorTable
        doctors={paged}
        totalCount={totalCount}
        page={page}
        totalPages={totalPages}
        isLoading={loadingList}
        selectedSpecialties={specialties.values}
        selectedStatuses={statuses.values}
        onToggleSpecialty={toggleSpecialty}
        onToggleStatus={toggleStatus}
        onClearFilters={clearFilters}
        onPageChange={setPage}
        onAddDoctor={() => setAddOpen(true)}
        onEdit={handleEdit}
        onMore={handleMore}
        searchValue={search}
        onSearchChange={setSearch}
      />

      {/* Add Doctor Dialog */}
      <AddDoctorDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onDoctorAdded={() => {
          setAddOpen(false);
          doFetch();
        }}
      />

      {/* Edit Doctor Dialog */}
      <EditDoctorDialog
        doctor={editDialog.target}
        open={editDialog.isOpen}
        onOpenChange={editDialog.setIsOpen}
        onDoctorUpdated={() => {
          editDialog.close();
          doFetch();
        }}
      />

      {/* Delete Doctor Dialog */}
      <DeleteDoctorDialog
        doctor={deleteDialog.target}
        open={deleteDialog.isOpen}
        onOpenChange={deleteDialog.setIsOpen}
        onDeleted={() => {
          deleteDialog.close();
          doFetch();
        }}
      />

      {/* More Menu */}
      {moreMenu.target && (
        <DoctorMoreMenu
          doctor={moreMenu.target}
          anchorRef={moreAnchor}
          open={moreMenu.isOpen}
          onClose={moreMenu.close}
          onViewDetail={detailSheet.open}
          onViewSchedule={handleViewSchedule}
          onToggleStatus={suspendDialog.open}
          onDelete={deleteDialog.open}
        />
      )}

      {/* Detail Sheet */}
      <DoctorDetailSheet 
        isOpen={detailSheet.isOpen}
        onClose={detailSheet.reset}
        doctor={detailSheet.target}
      />

      {/* Suspend Doctor Dialog */}
      <SuspendDoctorDialog
        doctor={suspendDialog.target}
        open={suspendDialog.isOpen}
        onOpenChange={(open) => { if (!open) suspendDialog.reset(); }}
        onConfirm={handleConfirmSuspend}
        loading={loadingList}
      />
    </div>
  );
}
