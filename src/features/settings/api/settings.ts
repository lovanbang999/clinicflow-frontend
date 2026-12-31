import { apiClient } from '@/lib/api/client';
import { dataOf } from '@/lib/api/data';
import type { WeekdayCode } from '@/lib/weekdays';
import type { ApiResponse, FlowConfig } from '@/types';

export interface ClinicProfile {
  name: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  logoUrl: string;
  licenseNumber: string;
  facilityCode: string;
  healthStationName: string;
  healthStationPhone: string;
  openDays: WeekdayCode[];
  openTime: string;
  closeTime: string;
}

export interface BookingRules {
  openTime: string;
  closeTime: string;
  slotDuration: number;
  noShowGraceMinutes: number;
  cancelationWindowHours: number;
  allowOnlineBooking: boolean;
}

export interface NotificationConfig {
  enableEmailReminders: boolean;
  enableSmsReminders: boolean;
  reminderSchedule: string;
  smtpHost: string;
  smtpPort: string;
}

export interface AdminSettings {
  clinic: ClinicProfile;
  flow: FlowConfig;
  booking: BookingRules;
  notification: NotificationConfig;
  security: Record<string, unknown>;
}

/** Details printed on invoices, receipts and medical records. */
export type PrintedClinicProfile = Partial<Pick<ClinicProfile, 'name' | 'address' | 'phone' | 'taxId' | 'licenseNumber'>>;

export const settingsApi = {
  getClinicProfile: async (): Promise<PrintedClinicProfile> => {
    const response = await apiClient.get<ApiResponse<PrintedClinicProfile>>('/clinic-profile');
    return response.data.data ?? {};
  },

  getAllSettings: async (): Promise<AdminSettings> => {
    const response = await apiClient.get<ApiResponse<AdminSettings>>('/admin/settings');
    if (!response.data.data) throw new Error('Failed to fetch admin settings');
    return response.data.data;
  },

  updateClinicProfile: async (data: Partial<ClinicProfile>): Promise<ClinicProfile> => {
    const response = await apiClient.patch<ApiResponse<ClinicProfile>>('/admin/settings/clinic-profile', data);
    if (!response.data.data) throw new Error('Failed to update clinic profile');
    return response.data.data;
  },

  updateFlow: (change: Partial<FlowConfig>) =>
    dataOf<FlowConfig>(apiClient.patch('/admin/settings/flow', change)),
};
