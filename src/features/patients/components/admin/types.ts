// Domain types
export type PatientGender = 'MALE' | 'FEMALE' | 'OTHER';
export type PatientStatus = 'active' | 'inactive' | 'pending';
export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

// Filter constants
export const ALL_GENDERS: PatientGender[] = ['MALE', 'FEMALE', 'OTHER'];
export const ALL_STATUSES: PatientStatus[] = ['active', 'inactive', 'pending'];
export const ALL_BLOOD_TYPES: BloodType[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Style maps
export const GENDER_STYLES: Record<PatientGender, string> = {
  MALE:   'bg-soft text-primary border-primary/25',
  FEMALE: 'bg-destructive-soft text-destructive border-destructive/25',
  OTHER:  'bg-surface text-muted-ink border-border',
};

export const STATUS_STYLES: Record<PatientStatus, { wrapper: string; dot: string }> = {
  active:   { wrapper: 'bg-done-soft text-done border-done/25', dot: 'bg-done' },
  inactive: { wrapper: 'bg-muted text-muted-ink border-border',    dot: 'bg-avatar'    },
  pending:  { wrapper: 'bg-warn-soft text-warn border-warn/25',   dot: 'bg-warn'   },
};

export const BLOOD_TYPE_STYLES: Record<BloodType, string> = {
  'A+':  'bg-destructive-soft text-destructive border-destructive/25',
  'A-':  'bg-destructive-soft text-destructive border-destructive/25',
  'B+':  'bg-warn-soft text-warn border-warn/25',
  'B-':  'bg-warn-soft text-warn border-warn/25',
  'AB+': 'bg-lab-soft text-lab border-lab/25',
  'AB-': 'bg-lab-soft text-lab border-lab/25',
  'O+':  'bg-soft text-primary border-primary/25',
  'O-':  'bg-soft text-primary border-primary/25',
};
