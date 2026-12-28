'use client';

import { useCallback, useEffect } from 'react';
import { CircleNotchIcon } from '@phosphor-icons/react';
import { EditUserDialog } from '@/features/users/components/EditUserDialog';
import { useAdminUsers } from '@/features/users/hooks/useAdminUsers';
import { useDialogTarget } from '@/hooks/useDialogTarget';
import { useSearchPagination } from '@/hooks/useSearchPagination';
import { useToggleSet } from '@/hooks/useToggleSet';
import { DEFAULT_PAGE_SIZE } from '@/lib/utils/pagination';
import { UserRole, User } from '@/types';
import { AdminUserStats } from '@/features/users/components/AdminUserStats';
import { AdminUserFilters } from '@/features/users/components/AdminUserFilters';
import { AdminUserTable } from '@/features/users/components/AdminUserTable';
import { AdminUserPagination } from '@/features/users/components/AdminUserPagination';

type Status = 'Active' | 'Inactive';

export default function AdminUsersPage() {
  const {
    users,
    pagination,
    loadingList,
    fetchUsers,
    stats,
    loadingStats,
    fetchStats,
    suspendUser,
    deleteUser,
  } = useAdminUsers();

  const { search, debouncedSearch, setSearch, page, setPage, resetPage } = useSearchPagination();
  const roles = useToggleSet<UserRole>();
  const statuses = useToggleSet<Status>();
  const editDialog = useDialogTarget<User>();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // The API filters by one role/status at a time, so a multi-selection means "no filter".
  const loadUsers = useCallback(
    () =>
      fetchUsers({
        page,
        limit: DEFAULT_PAGE_SIZE,
        search: debouncedSearch || undefined,
        role: roles.values.size === 1 ? [...roles.values][0] : undefined,
        isActive: statuses.values.size === 1 ? statuses.values.has('Active') : undefined,
      }),
    [fetchUsers, page, debouncedSearch, roles.values, statuses.values],
  );

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const refresh = () => {
    loadUsers();
    fetchStats();
  };

  const toggleRole = (role: UserRole) => {
    resetPage();
    roles.toggle(role);
  };

  const toggleStatus = (status: Status) => {
    resetPage();
    statuses.toggle(status);
  };

  const clearFilters = () => {
    roles.clear();
    statuses.clear();
    setSearch('');
  };

  const handleToggleStatus = async (user: User, reason: string) => {
    await suspendUser(user.id, { isActive: !user.isActive, reason: reason || undefined });
    refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteUser(id);
    refresh();
  };

  return (
    <div className="p-8 space-y-8">
      {/* Stats */}
      <AdminUserStats stats={stats} loadingStats={loadingStats} />

      {/* Table card */}
      <div className="bg-white rounded-2xl border border-[#e5e7eb] shadow-sm overflow-hidden flex flex-col relative min-h-[400px]">
        {loadingList && (
          <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center backdrop-blur-[1px]">
            <CircleNotchIcon size={32} className="text-[#1392ec] animate-spin" />
          </div>
        )}

        <AdminUserFilters
          search={search}
          onSearchChange={setSearch}
          selectedRoles={roles.values}
          selectedStatuses={statuses.values}
          onToggleRole={toggleRole}
          onToggleStatus={toggleStatus}
          onClearFilters={clearFilters}
          onUserAdded={refresh}
        />

        <AdminUserTable
          users={users}
          loadingList={loadingList}
          onEdit={editDialog.open}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
        />

        <AdminUserPagination
          page={page}
          limit={DEFAULT_PAGE_SIZE}
          totalItems={pagination.total}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      <EditUserDialog 
        user={editDialog.target}
        open={editDialog.isOpen}
        onOpenChange={editDialog.setIsOpen}
        onUserUpdated={refresh}
      />
    </div>
  );
}
