// Domain types
export type DoctorStatus = 'Active' | 'OnLeave' | 'Inactive';

export type Specialty =
  | 'Cardiology'
  | 'Neurology'
  | 'Pediatrics'
  | 'Orthopedics'
  | 'Emergency'
  | 'Dermatology'
  | 'Oncology'
  | 'Psychiatry';

export type Doctor = {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  specialty: Specialty;
  experience: number; // years
  status: DoctorStatus;
  consultationFee?: number;
  roomName?: string | null;
};

// Style maps
export const SPECIALTY_STYLES: Record<string, string> = {
  Cardiology:  'bg-soft text-primary border-primary/25',
  Neurology:   'bg-lab-soft text-lab border-lab/25',
  Pediatrics:  'bg-destructive-soft text-destructive border-destructive/25',
  Orthopedics: 'bg-warn-soft text-warn border-warn/25',
  Emergency:   'bg-destructive-soft text-destructive border-destructive/25',
  Dermatology: 'bg-soft text-primary border-primary/25',
  Oncology:    'bg-lab-soft text-lab border-lab/25',
  Psychiatry:  'bg-lab-soft text-lab border-lab/25',
};

export const STATUS_STYLES: Record<DoctorStatus, { wrapper: string; dot: string }> = {
  Active:   { wrapper: 'bg-done-soft text-done border-done/25', dot: 'bg-done' },
  OnLeave:  { wrapper: 'bg-warn-soft text-warn border-warn/25',   dot: 'bg-warn'   },
  Inactive: { wrapper: 'bg-muted text-muted-ink border-border',    dot: 'bg-avatar'    },
};

// Filter constants
export const ALL_SPECIALTIES: Specialty[] = [
  'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics',
  'Emergency',  'Dermatology', 'Oncology', 'Psychiatry',
];

export const ALL_STATUSES: DoctorStatus[] = ['Active', 'OnLeave', 'Inactive'];
