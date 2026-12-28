'use client';

import { useCallback } from 'react';
import { adminUsersApi } from '@/features/users/api/admin-users';
import {
  AdminCreateUserDto,
  AdminUpdateUserDto,
  AdminSuspendUserDto,
  UserFilters,
} from '@/types';
import { usePaginatedList } from '@/hooks/usePaginatedList';
import { useApiResource } from '@/hooks/useApiResource';
import { useApiHandler } from '@/hooks/useApiHandler';

const getUsersPage = async (filters: UserFilters) => {
  const { users, pagination } = await adminUsersApi.getUsers(filters);
  return { items: users, pagination };
};

const STATS_OPTIONS = { errorFallbackMsg: 'fetchUserStatsError' };

export const useAdminUsers = () => {
  const {
    items: users,
    pagination,
    isLoading: loadingList,
    fetchList,
  } = usePaginatedList(getUsersPage, 'fetchUsersError');
  const {
    data: stats,
    isLoading: loadingStats,
    fetchData,
  } = useApiResource(adminUsersApi.getStatistics, STATS_OPTIONS);
  const { execute } = useApiHandler();

  // Errors are already shown as toasts, so callers never need to catch.
  const fetchUsers = useCallback(
    (filters: UserFilters) => fetchList(filters).catch(() => {}),
    [fetchList],
  );
  const fetchStats = useCallback(() => fetchData().catch(() => {}), [fetchData]);

  const createUser = async (data: AdminCreateUserDto) => {
    return execute(
      () => adminUsersApi.createUser(data),
      {
        onSuccessMsg: 'createUserSuccess',
        errorFallbackMsg: 'createUserError'
      }
    );
  };

  const suspendUser = async (id: string, data: AdminSuspendUserDto) => {
    return execute(
      () => adminUsersApi.suspendUser(id, data),
      {
        onSuccessMsg: data.isActive ? 'reinstateUserSuccess' : 'suspendUserSuccess',
        errorFallbackMsg: 'updateUserStatusError'
      }
    );
  };

  const updateUser = async (id: string, data: AdminUpdateUserDto) => {
    return execute(
      () => adminUsersApi.updateUser(id, data),
      {
        onSuccessMsg: 'updateUserSuccess',
        errorFallbackMsg: 'updateUserError'
      }
    );
  };

  const resetPassword = async (id: string) => {
    return execute(
      () => adminUsersApi.resetPassword(id),
      { errorFallbackMsg: 'resetPasswordError' }
    );
  };

  const deleteUser = async (id: string) => {
    return execute(
      () => adminUsersApi.deleteUser(id),
      {
        onSuccessMsg: 'deleteUserSuccess',
        errorFallbackMsg: 'deleteUserError'
      }
    );
  };

  return {
    users,
    pagination,
    loadingList,
    fetchUsers,
    stats,
    loadingStats,
    fetchStats,
    createUser,
    suspendUser,
    updateUser,
    resetPassword,
    deleteUser,
  };
};
