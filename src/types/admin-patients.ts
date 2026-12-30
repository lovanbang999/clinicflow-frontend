export interface PatientRow {
  id: string;
  fullName: string;
  avatar?: string | null;
  email?: string | null;
  phone?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  isActive: boolean;
  bloodType?: string | null;
  lastVisit?: string | null;
  nextAppointment?: string | null;
  assignedDoctor?: string | null;
  status?: 'active' | 'inactive' | 'pending';
}
