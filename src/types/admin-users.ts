import type { StaffRole } from './user';

export interface AdminCreateUserDto {
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  roles: StaffRole[];
  licenseNumber?: string;
  licenseIssuedAt?: string;
  prescriberCode?: string;
}
