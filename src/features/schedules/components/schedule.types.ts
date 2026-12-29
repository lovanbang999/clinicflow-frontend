import { AdminScheduleSlot } from '@/types';

export const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export type DoctorColor = {
  bg: string;
  border: string;
  text: string;
  textDark: string;
  textLight: string;
  pill: string;
};

const COLOR_PALETTE: DoctorColor[] = [
  { bg: 'bg-soft', border: 'border-primary', text: 'text-primary', textDark: 'text-primary', textLight: 'text-primary', pill: 'bg-soft text-primary border-primary/25' },
  { bg: 'bg-done-soft', border: 'border-done', text: 'text-done', textDark: 'text-done', textLight: 'text-done', pill: 'bg-done-soft text-done border-done/25' },
  { bg: 'bg-done-soft', border: 'border-done', text: 'text-done', textDark: 'text-done', textLight: 'text-done', pill: 'bg-done-soft text-done border-done/25' },
  { bg: 'bg-warn-soft', border: 'border-warn', text: 'text-warn', textDark: 'text-warn', textLight: 'text-warn', pill: 'bg-warn-soft text-warn border-warn/25' },
  { bg: 'bg-destructive-soft', border: 'border-destructive', text: 'text-destructive', textDark: 'text-destructive', textLight: 'text-destructive', pill: 'bg-destructive-soft text-destructive border-destructive/25' },
];

export function getDoctorColor(doctorId: string): DoctorColor {
  const idx = [...doctorId].reduce((acc, c) => acc + c.charCodeAt(0), 0) % COLOR_PALETTE.length;
  return COLOR_PALETTE[idx];
}

export type VisibleDoctor = AdminScheduleSlot['doctor'];

export const STATUS_STYLES: Record<string, { wrapper: string; dot: string }> = {
  scheduled: { wrapper: 'bg-soft text-primary border-primary/25', dot: 'bg-primary' },
  completed: { wrapper: 'bg-done-soft text-done border-done/25', dot: 'bg-done' },
  canceled: { wrapper: 'bg-destructive-soft text-destructive border-destructive/25', dot: 'bg-destructive' },
};
