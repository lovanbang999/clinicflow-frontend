import type { AppMessages } from '@/i18n/messages';
import { apiClient } from '@/lib/api/client';
import type { BoardVisit } from '@/types';

type StatusTexts = AppMessages['domain']['status'];

export interface MonthlyTrendItem {
  month: string; // e.g. "2026-01"
  count: number;
}

export interface DiseaseItem {
  code: string | null;
  name: string;
  count: number;
}

export interface SpendingData {
  total: number;
  thisYear: number;
}

/** How a visit or an appointment ended. */
export interface EndingItem {
  status: 'COMPLETED' | 'LEFT_EARLY' | 'CANCELLED' | 'NO_SHOW';
  count: number;
}

export interface DoctorSummary {
  total: number;
  prevTotal: number;
  deltaTotal: number;
  completed: number;
  prevCompleted: number;
  deltaCompleted: number;
  absentCancel: number;
  prevAbsentCancel: number;
  deltaAbsentCancel: number;
  revenue: number;
  prevRevenue: number;
  deltaRevenue: number;
  sourceBreakdown: { online: number; walkIn: number; phone: number };
  /** From the first look at the patient to the signature. Null when nothing was measured. */
  avgMinutes: number | null;
}

export interface NamedCount {
  name: string;
  count: number;
}

export interface WeeklyTrendItem {
  day: string;
  count: number;
}

type VisitPlace = Pick<BoardVisit, 'status' | 'station'>;

export interface RecentVisit extends VisitPlace {
  id: string;
  visitDate: string;
  patientProfile: { fullName: string; patientCode: string };
  medicalRecord: { diagnosisName: string | null } | null;
}

/** Somebody who arrived has a visit, somebody still expected only a booking. */
export interface TodayRow {
  id: string;
  time: string | null;
  patientName: string;
  visit: VisitPlace | null;
  booking: { status: keyof StatusTexts['booking']; serviceName: string | null } | null;
}

export interface ClinicalFigures {
  avgWaitMinutes: number | null;
  returnRate: number;
  labOrderRate: number;
  icdUsageRate: number;
  newPatientRate: number;
  followUpRate: number;
  meta: { totalVisits: number; totalRecords: number; periodMonths: number };
}

export const analyticsApi = {
  // Patient
  getPatientVisitTrend: async (): Promise<MonthlyTrendItem[]> => {
    const res = await apiClient.get('/analytics/patient/me/visit-trend');
    return res.data.data;
  },
  getPatientTopDiseases: async (): Promise<DiseaseItem[]> => {
    const res = await apiClient.get('/analytics/patient/me/top-diseases');
    return res.data.data;
  },
  getPatientTotalSpending: async (): Promise<SpendingData> => {
    const res = await apiClient.get('/analytics/patient/me/total-spending');
    return res.data.data;
  },

  // Doctor
  getDoctorTopDiagnoses: async (): Promise<DiseaseItem[]> => {
    const res = await apiClient.get('/analytics/doctor/me/top-diagnoses');
    return res.data.data;
  },
  getDoctorEndings: async (): Promise<EndingItem[]> => {
    const res = await apiClient.get('/analytics/doctor/me/booking-status');
    return res.data.data;
  },
  getDoctorPatientsPerMonth: async (): Promise<MonthlyTrendItem[]> => {
    const res = await apiClient.get('/analytics/doctor/me/patients-per-month');
    return res.data.data;
  },
  getDoctorSummary: async (period = 'month'): Promise<DoctorSummary> => {
    const res = await apiClient.get(`/analytics/doctor/me/summary?period=${period}`);
    return res.data.data;
  },
  getDoctorRecentVisits: async (): Promise<RecentVisit[]> => {
    const res = await apiClient.get('/analytics/doctor/me/recent-patients');
    return res.data.data;
  },
  getDoctorToday: async (): Promise<TodayRow[]> => {
    const res = await apiClient.get('/analytics/doctor/me/today-schedule');
    return res.data.data;
  },
  getDoctorHeatmap: async (): Promise<number[][]> => {
    const res = await apiClient.get('/analytics/doctor/me/heatmap');
    return res.data.data;
  },
  getDoctorClinicalFigures: async (): Promise<ClinicalFigures> => {
    const res = await apiClient.get('/analytics/doctor/me/clinical-kpis');
    return res.data.data;
  },
  getDoctorTopServices: async (): Promise<NamedCount[]> => {
    const res = await apiClient.get('/analytics/doctor/me/top-services');
    return res.data.data;
  },
  getDoctorWeek: async (): Promise<WeeklyTrendItem[]> => {
    const res = await apiClient.get('/analytics/doctor/me/weekly-bookings');
    return res.data.data;
  },
};
