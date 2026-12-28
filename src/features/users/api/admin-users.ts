import { apiClient } from '@/lib/api/client';
import {
  AdminUserStats,
  AdminCreateUserDto,
  AdminUpdateUserDto,
  AdminSuspendUserDto,
  CreatedStaff,
  UserFilters,
  UsersListResponse,
  User,
  ApiResponse,
} from '@/types';

export const adminUsersApi = {
  // Get users list (paginated, filtered)
  getUsers: async (filters: UserFilters): Promise<UsersListResponse> => {
    const response = await apiClient.get<ApiResponse<UsersListResponse>>('/admin/users', {
      params: filters,
    });

    if (!response.data.data) {
      throw new Error('Failed to fetch users');
    }

    return response.data.data;
  },

  // Get user statistics
  getStatistics: async (): Promise<AdminUserStats> => {
    const response = await apiClient.get<ApiResponse<AdminUserStats>>('/admin/users/statistics');

    if (!response.data.data) {
      throw new Error('Failed to fetch user statistics');
    }

    return response.data.data;
  },

  // Get user by ID
  getUserById: async (id: string): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>(`/admin/users/${id}`);

    if (!response.data.data) {
      throw new Error('Failed to fetch user');
    }

    return response.data.data;
  },

  // Create a new user (Admin)
  createUser: async (data: AdminCreateUserDto): Promise<CreatedStaff> => {
    const response = await apiClient.post<ApiResponse<CreatedStaff>>('/admin/users', data);

    if (!response.data.data) {
      throw new Error('Failed to create user');
    }

    return response.data.data;
  },

  // Update user (Admin)
  updateUser: async (id: string, data: AdminUpdateUserDto): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>(`/admin/users/${id}`, data);

    if (!response.data.data) {
      throw new Error('Failed to update user');
    }

    return response.data.data;
  },

  /** Returns the new temporary password, which is shown once. */
  resetPassword: async (id: string): Promise<string> => {
    const response = await apiClient.post<ApiResponse<{ temporaryPassword: string }>>(
      `/admin/users/${id}/reset-password`,
    );

    if (!response.data.data) {
      throw new Error('Failed to reset password');
    }

    return response.data.data.temporaryPassword;
  },

  // Suspend/Reinstate user
  suspendUser: async (id: string, data: AdminSuspendUserDto): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>(`/admin/users/${id}/suspend`, data);

    if (!response.data.data) {
      throw new Error('Failed to suspend/reinstate user');
    }

    return response.data.data;
  },

  // Soft delete user
  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/users/${id}`);
  },
};
