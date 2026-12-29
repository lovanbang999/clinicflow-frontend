import { apiClient } from '@/lib/api/client';

export type LabFormType = 'BLOOD_LAB' | 'IMAGING' | 'ECG' | 'ENDOSCOPY' | 'SPIROMETRY' | 'GENERAL';

export interface LabResult {
  id: string;
  resultText?: string;
  resultFileUrl?: string;
  isAbnormal?: boolean;
  abnormalNote?: string;
  recordedBy: string;
  resultDate: string;
}

export interface LabOrder {
  id: string;
  bookingId: string;
  testName: string;
  testDescription?: string;
  serviceId?: string;
  status: 'PENDING' | 'PAID' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  orderedAt: string;
  assignedTechnicianId?: string | null;
  result?: LabResult;
  service?: {
    id: string;
    name: string;
    price?: number;
    labFormType?: LabFormType;
    categoryId?: string;
  };
  assignedTechnician?: {
    id: string;
    fullName: string;
    avatar?: string | null;
  } | null;
  // Included in pending lists
  patientProfile?: {
    fullName: string;
    patientCode: string;
    gender?: string;
    dateOfBirth?: string;
  };
  booking?: {
    bookingCode: string;
    doctor: { fullName: string; specialties?: string[] };
  };
  medicalRecord?: {
    bloodPressure?: string | null;
    heartRate?: number | null;
    temperature?: number | null;
    spO2?: number | null;
    weightKg?: number | null;
    heightCm?: number | null;
    bmi?: number | null;
    chiefComplaint?: string | null;
    clinicalFindings?: string | null;
    doctorNotes?: string | null;
    allergies?: string | null;
    diagnosisName?: string | null;
  };
  recentResults?: (LabOrder & {
    assignedTechnician?: { fullName: string } | null;
  })[];
}

export interface CreateLabOrderDto {
  bookingId: string;
  testName: string;
  testDescription?: string;
  serviceId?: string;
  assignedTechnicianId?: string;
}

export interface UploadLabResultDto {
  resultText?: string;
  resultFileUrl?: string;
  isAbnormal?: boolean;
  abnormalNote?: string;
}

export const labOrdersApi = {
  createOrder: async (data: CreateLabOrderDto): Promise<LabOrder> => {
    const response = await apiClient.post('/lab-orders', data);
    return response.data.data;
  },

  getOrdersByBooking: async (bookingId: string): Promise<LabOrder[]> => {
    const response = await apiClient.get(`/lab-orders/booking/${bookingId}`);
    return response.data.data;
  },

  getOrderById: async (id: string): Promise<LabOrder> => {
    const response = await apiClient.get(`/lab-orders/${id}`);
    return response.data.data;
  },

  getPendingOrders: async (): Promise<LabOrder[]> => {
    const response = await apiClient.get('/lab-orders/pending');
    return response.data.data;
  },

  getReadyToPerformOrders: async (): Promise<LabOrder[]> => {
    const response = await apiClient.get('/lab-orders/pending-ready');
    return response.data.data;
  },

  getTechnicianStats: async (): Promise<{ pending: number; inProgress: number; completedToday: number }> => {
    const response = await apiClient.get('/lab-orders/technician/stats');
    return response.data.data;
  },

  getTechnicianHistory: async (params?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    labFormType?: LabFormType;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ items: LabOrder[]; total: number; pages: number; page: number; limit: number }> => {
    const response = await apiClient.get('/lab-orders/technician/history', { params });
    return response.data.data;
  },

  updateOrderStatus: async (
    labOrderId: string,
    status: LabOrder['status'],
  ): Promise<LabOrder> => {
    const response = await apiClient.patch(`/lab-orders/${labOrderId}/status`, {
      status,
    });
    return response.data.data;
  },

  addResult: async (labOrderId: string, data: UploadLabResultDto): Promise<LabOrder> => {
    const response = await apiClient.patch(`/lab-orders/${labOrderId}/result`, data);
    return response.data.data;
  },

  deleteOrder: async (labOrderId: string): Promise<void> => {
    await apiClient.delete(`/lab-orders/${labOrderId}`);
  },

  uploadResultFile: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post('/upload/lab-result', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data.url;
  },
};
