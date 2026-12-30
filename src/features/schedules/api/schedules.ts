import { apiClient } from '@/lib/api/client';
import { TimeSlot, AvailableSlotsQuery, SmartSuggestion, SmartSuggestionsQuery, WorkingHours } from '@/types';

export const schedulesApi = {
  // Get available time slots
  getAvailableSlots: async (params: AvailableSlotsQuery): Promise<TimeSlot[]> => {
    const response = await apiClient.get<{
      success: boolean;
      data: { 
        availableSlots: Array<{ 
          time: string; 
          bookedCount: number; 
          maxSlots: number; 
          available: boolean 
        }>; 
        total: number 
      };
    }>('/schedules/available-slots', { params });
    
    return response.data.data.availableSlots.map(slot => ({
      time: slot.time,
      available: slot.available,
      bookedCount: slot.bookedCount,
      maxSlots: slot.maxSlots,
    }));
  },

  // Get smart suggestions
  getSmartSuggestions: async (params: SmartSuggestionsQuery): Promise<SmartSuggestion[]> => {
    const response = await apiClient.get<{ success: boolean; data: { suggestions: SmartSuggestion[]; totalFound: number } }>('/suggestions/smart', { params });
    return response.data.data.suggestions || [];
  },

  // Bulk update working hours
  bulkUpdateWorkingHours: async (data: {
    doctorId: string;
    items: {
      dayOfWeek: string;
      startTime: string;
      endTime: string;
      enabled: boolean;
      breakStartTime?: string | null;
      breakEndTime?: string | null;
    }[];
  }): Promise<WorkingHours[]> => {
    const response = await apiClient.post<{ data: WorkingHours[] }>(
      '/schedules/working-hours/bulk',
      data,
    );
    return response.data.data;
  },

  // Slot Reservations
  reserveSlot: async (data: {
    doctorId: string;
    date: string;
    startTime: string;
    patientProfileId: string;
  }): Promise<void> => {
    await apiClient.post('/schedules/reserve-slot', data);
  },

  releaseSlot: async (data: {
    doctorId: string;
    date: string;
    startTime: string;
    patientProfileId: string;
  }): Promise<void> => {
    await apiClient.post('/schedules/release-slot', data);
  },
};
