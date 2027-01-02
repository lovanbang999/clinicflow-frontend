import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { StaffRole } from '@/lib/auth/permissions';

export interface TeamMember {
  id: string;
  fullName: string;
  username: string | null;
  email: string;
  phone: string | null;
  avatar: string | null;
  roles: StaffRole[];
  licenseNumber: string | null;
  licenseIssuedAt: string | null;
  prescriberCode: string | null;
  isActive: boolean;
  lockReason: string | null;
  /** PAUSED: too many wrong passwords. NEW: still on the temporary password. */
  state: 'LOCKED' | 'PAUSED' | 'NEW' | 'IN_USE';
  patientsWaiting: number;
  doctor: {
    specialties: string[];
    qualifications: string[];
    yearsOfExperience: number;
    bio: string | null;
    room: { id: string; name: string } | null;
    fee: number | null;
    serviceIds: string[];
    hasHours: boolean;
  } | null;
}

export interface StaffInput {
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  roles: StaffRole[];
  licenseNumber?: string;
  licenseIssuedAt?: string;
  prescriberCode?: string;
  doctor?: {
    specialties: string[];
    roomId?: string;
    serviceIds?: string[];
    fee?: number;
    qualifications?: string[];
    yearsOfExperience?: number;
    bio?: string;
  };
}

export const teamApi = {
  list: () => dataOf<TeamMember[]>(apiClient.get('admin/team')),
  create: (input: StaffInput) =>
    dataOf<{ id: string; temporaryPassword: string }>(apiClient.post('admin/users', input)),
  update: (id: string, input: Partial<StaffInput>) =>
    dataOf<{ id: string }>(apiClient.patch(`admin/users/${id}`, input)),
  setActive: (id: string, isActive: boolean, reason?: string) =>
    dataOf<unknown>(apiClient.patch(`admin/users/${id}/suspend`, { isActive, reason: reason || undefined })),
  unlock: (id: string) => dataOf<unknown>(apiClient.post(`admin/users/${id}/unlock`)),
  /** The new temporary password. Nobody can read it a second time. */
  resetPassword: async (id: string) =>
    (await dataOf<{ temporaryPassword: string }>(apiClient.post(`admin/users/${id}/reset-password`)))
      .temporaryPassword,
};
