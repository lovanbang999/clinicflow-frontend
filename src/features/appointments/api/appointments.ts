import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { VisitPatient } from '@/types';

export type Weekday =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface WorkingDay {
  dayOfWeek: Weekday;
  startTime: string;
  endTime: string;
  breakStartTime: string | null;
  breakEndTime: string | null;
}

export type DayPart = 'MORNING' | 'AFTERNOON';

export interface CalendarDoctor {
  id: string;
  fullName: string;
  doctorProfile: { specialties: string[]; consultationFee: string | null } | null;
  workingHours: WorkingDay[];
  offDays: { offDate: string }[];
  breakTimes: { breakDate: string; startTime: string; endTime: string }[];
}

export interface Appointment {
  id: string;
  bookingCode: string;
  bookingDate: string;
  startTime: string;
  endTime: string | null;
  status: string;
  appointment: 'BOOKED' | 'ARRIVED' | 'CANCELLED' | 'NO_SHOW';
  source: string;
  doctorId: string;
  patientNotes: string | null;
  service: { id: string; name: string } | null;
  patientProfile: VisitPatient;
  visit: { id: string; station: string; status: string } | null;
  serviceRequest: { id: string; status: string } | null;
}

export interface Calendar {
  doctors: CalendarDoctor[];
  bookings: Appointment[];
}

export interface Slot {
  doctorId: string;
  date: string;
  startTime: string;
}

export const appointmentsApi = {
  calendar: (from: string, to = from) =>
    dataOf<Calendar>(apiClient.get('appointments', { params: { from, to } })),
  book: (input: Slot & { patientProfileId: string; serviceId?: string; note?: string }) =>
    dataOf<Appointment>(apiClient.post('appointments', input)),
  move: (id: string, input: Slot & { reason?: string }) =>
    dataOf<Appointment>(apiClient.put(`appointments/${id}/time`, input)),
  cancel: (id: string, reason: string) =>
    dataOf<unknown>(apiClient.patch(`bookings/${id}/cancel`, { reason })),
  noShow: (id: string) => dataOf<unknown>(apiClient.patch(`bookings/${id}/no-show`)),
  /** Arrived for a booked time. Opens the visit. */
  checkIn: (id: string) => dataOf<unknown>(apiClient.post(`bookings/${id}/check-in`)),
};
