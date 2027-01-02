import { apiClient } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { ApiResponse, User, UpdateProfileDto, ChangePasswordDto } from '@/types';

export const usersApi = {
  // Get current user profile
  getMyProfile: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/users/me');

      if (!response.data.data) {
        throw new Error('Failed to fetch profile');
      }

      return response.data.data;
},

  // Update current user profile
  updateMyProfile: async (data: UpdateProfileDto): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>('/users/me', data);

      if (!response.data.data) {
        throw new Error('Failed to update profile');
      }

      return response.data.data;
},

  // Change password
  /** Every session ends, so this one continues with the token that comes back. */
  changePassword: async (data: ChangePasswordDto): Promise<void> => {
    const response = await apiClient.patch<ApiResponse<{ accessToken: string }>>(
      '/users/me/password',
      data,
    );
    if (response.data.data) {
      useAuthStore.getState().setAccessToken(response.data.data.accessToken);
    }
  },

  // Upload avatar
  uploadAvatar: async (file: File): Promise<string> => {
    const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<ApiResponse<{ url: string }>>(
        '/upload/avatar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      if (!response.data.data?.url) {
        throw new Error('Failed to upload avatar');
      }

      return response.data.data.url;
},
};
