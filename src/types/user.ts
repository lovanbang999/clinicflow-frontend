import type { Permission, StaffRole } from '@/lib/auth/permissions';

export type { StaffRole };

export type AccountType = 'PATIENT' | 'STAFF';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  accountType: AccountType;
  /** Empty for patients. */
  roles: StaffRole[];
  /** Only for the person who is signed in. */
  permissions?: Permission[];
  username?: string | null;
  /** The language of emails, and of the app after signing in. */
  locale?: string;
  licenseNumber?: string | null;
  licenseIssuedAt?: string | null;
  isActive: boolean;
  isPasswordTemp?: boolean;
  dateOfBirth?: string;
  gender?: Gender;
  address?: string;
  createdAt: string;
  updatedAt: string;
  patientProfile?: {
    id: string;
    patientCode: string;
    isGuest: boolean;
    bloodType?: string;
    nationalId?: string;
    insuranceNumber?: string;
    insuranceProvider?: string;
    insuranceExpiry?: string;
    allergies?: string;
    chronicConditions?: string;
    familyHistory?: string;
    heightCm?: number;
    weightKg?: number;
  };
  doctorProfile?: {
    id: string;
    specialties?: string[];
    qualifications?: string[];
    bio?: string;
    yearsOfExperience?: number;
    rating?: number;
  };
}

export interface UpdateProfileDto {
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: Gender;
  address?: string;
  bloodType?: string;
  heightCm?: number;
  weightKg?: number;
  allergies?: string;
  chronicConditions?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface UserFilters {
  role?: StaffRole;
  isActive?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface UsersListResponse {
  users: User[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
