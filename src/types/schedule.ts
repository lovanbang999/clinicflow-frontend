// src/types/schedule.ts
export enum DayOfWeek {
  MONDAY = 'MONDAY',
  TUESDAY = 'TUESDAY',
  WEDNESDAY = 'WEDNESDAY',
  THURSDAY = 'THURSDAY',
  FRIDAY = 'FRIDAY',
  SATURDAY = 'SATURDAY',
  SUNDAY = 'SUNDAY',
}

export interface WorkingHours {
  id: string;
  doctorId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  bookedCount: number;
  maxSlots: number;
}

export interface AvailableSlotsQuery {
  doctorId: string;
  patientId?: string;
  date: string;
  serviceId?: string; // Optional — Mô hình A: BS xác định dịch vụ sau, slots vẫn có thể query trước
}
