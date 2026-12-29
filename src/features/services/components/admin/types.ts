export interface Service {
  id: string;
  name: string;
  description?: string | null;
  iconUrl?: string | null;
  durationMinutes: number;
  price: number;
  maxSlotsPerHour: number;
  categoryId?: string | null;
  category?: {
    id: string;
    code: string;
    name: string;
  } | null;
  preparationNotes?: string | null;
  tags: string[];
  isActive: boolean;
  createdAt?: string;
}

export interface ServiceForm {
  name: string;
  description: string;
  iconUrl: string;
  price: string;
  durationMinutes: string;
  maxSlotsPerHour: string;
  categoryId: string;
  preparationNotes: string;
  tags: string; // Comma separated for input
  isActive: boolean;
}

export const DEFAULT_SERVICE_FORM: ServiceForm = {
  name: '',
  description: '',
  iconUrl: '',
  price: '',
  durationMinutes: '30',
  maxSlotsPerHour: '3',
  categoryId: '',
  preparationNotes: '',
  tags: '',
  isActive: true,
};

export const ICON_COLORS = [
  'bg-soft text-primary',
  'bg-soft text-primary',
  'bg-destructive-soft text-destructive',
  'bg-warn-soft text-warn',
  'bg-soft text-primary',
  'bg-done-soft text-done',
  'bg-warn-soft text-warn',
  'bg-soft text-primary',
] as const;

export function iconColor(idx: number) {
  return ICON_COLORS[idx % ICON_COLORS.length];
}
