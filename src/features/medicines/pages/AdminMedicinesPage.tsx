'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAdminMedicines } from '@/features/medicines/hooks/useAdminMedicines';
import { useDialogTarget } from '@/hooks/useDialogTarget';
import { useSearchPagination } from '@/hooks/useSearchPagination';
import { type AdminMedicine, type MedicineFiltersQuery } from '@/features/medicines/api/admin-medicines';
import { MedicineStatCards } from '@/features/medicines/components/MedicineStatCards';
import { MedicineTable } from '@/features/medicines/components/MedicineTable';
import { MedicineFormDialog } from '@/features/medicines/components/MedicineFormDialog';
import { DeleteMedicineDialog } from '@/features/medicines/components/DeleteMedicineDialog';
import { MedicineDetailDialog } from '@/features/medicines/components/MedicineDetailDialog';
import { DEFAULT_PAGE_SIZE } from '@/lib/utils/pagination';

type FilterActive = 'all' | 'active' | 'inactive';

export default function AdminMedicinesPage() {

  const {
    medicines,
    pagination,
    loadingList,
    stats,
    loadingStats,
    fetchMedicines,
    fetchStats,
    createMedicine,
    updateMedicine,
    deleteMedicine,
    restoreMedicine,
  } = useAdminMedicines();

  // Filters / pagination
  const { search, debouncedSearch, setSearch, page, setPage, resetPage } = useSearchPagination();
  const [filterActive, setFilterActive] = useState<FilterActive>('all');

  // Dialogs
  const [addOpen, setAddOpen] = useState(false);
  const [editMedicine, setEditMedicine] = useState<AdminMedicine | null>(null);
  const deleteDialog = useDialogTarget<AdminMedicine>();
  const detailDialog = useDialogTarget<AdminMedicine>();

  // Build query params from state
  const buildFilters = useCallback((): MedicineFiltersQuery => {
    const f: MedicineFiltersQuery = {
      page,
      limit: DEFAULT_PAGE_SIZE,
    };
    if (debouncedSearch) f.search = debouncedSearch;
    if (filterActive === 'active') f.isActive = true;
    if (filterActive === 'inactive') f.isActive = false;
    return f;
  }, [debouncedSearch, filterActive, page]);

  // Initial fetch
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchMedicines(buildFilters());
  }, [fetchMedicines, buildFilters]);

  // Handlers
  const handleRestore = async (med: AdminMedicine) => {
    await restoreMedicine(med.id);
    refresh();
  };

  const handleFilterChange = (f: FilterActive) => {
    setFilterActive(f);
    resetPage();
  };

  // Refresh both list and stat cards after mutations
  const refresh = useCallback(() => {
    fetchMedicines(buildFilters());
    fetchStats();
  }, [fetchMedicines, buildFilters, fetchStats]);

  // Form dialog callbacks
  const handleCreate = async (dto: Parameters<typeof createMedicine>[0]) => {
    await createMedicine(dto);
    refresh();
  };

  const handleUpdate = async (id: string, dto: Parameters<typeof updateMedicine>[1]) => {
    await updateMedicine(id, dto);
    refresh();
  };

  // Delete dialog callback
  const handleDeleteConfirm = async (id: string) => {
    await deleteMedicine(id);
    refresh();
  };

  return (
    <div className="p-8 space-y-6">
      <div className="space-y-6 focus-visible:outline-none">
        {/* Stat Cards */}
        <MedicineStatCards stats={stats} isLoading={loadingStats} />

        {/* Table */}
        <MedicineTable
          medicines={medicines}
          isLoading={loadingList}
          page={page}
          onPageChange={setPage}
          totalPages={pagination.totalPages}
          total={pagination.total}
          filterActive={filterActive}
          onFilterChange={handleFilterChange}
          search={search}
          onSearchChange={setSearch}
          onAddMedicine={() => setAddOpen(true)}
          onEdit={setEditMedicine}
          onDelete={deleteDialog.open}
          onRestore={handleRestore}
          onViewDetail={detailDialog.open}
        />
      </div>

      {/* Add / Edit dialog */}
      <MedicineFormDialog
        open={addOpen || editMedicine !== null}
        onOpenChange={(v) => {
          if (!v) {
            setAddOpen(false);
            setEditMedicine(null);
          }
        }}
        medicine={editMedicine}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      {/* Delete confirmation */}
      <DeleteMedicineDialog
        medicine={deleteDialog.target}
        open={deleteDialog.isOpen}
        onOpenChange={deleteDialog.setIsOpen}
        onConfirm={handleDeleteConfirm}
      />

      {/* Detail dialog */}
      <MedicineDetailDialog
        medicine={detailDialog.target}
        open={detailDialog.isOpen}
        onOpenChange={detailDialog.setIsOpen}
      />
    </div>
  );
}
