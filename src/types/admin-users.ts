import type { StaffRole, User } from './user';

export interface AdminUserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  usersByRole: Record<string, number>;
  doctorProfileCount: number;
}

export interface AdminCreateUserDto {
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  roles: StaffRole[];
  licenseNumber?: string;
  licenseIssuedAt?: string;
}

export type AdminUpdateUserDto = Partial<AdminCreateUserDto>;

/** The temporary password comes back once and is stored nowhere. */
export type CreatedStaff = User & { temporaryPassword: string };

export interface AdminSuspendUserDto {
  isActive: boolean;
  reason?: string;
}
