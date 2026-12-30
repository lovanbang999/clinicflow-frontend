import { apiClient } from '@/lib/api/client';
import { ApiResponse } from '@/types';
import { adaptPaginatedResponse } from '@/lib/api/api-paginator';

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  OPEN = 'OPEN',
  ISSUED = 'ISSUED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum InvoiceType {
  CONSULTATION = 'CONSULTATION', // Phiếu thu tiền khám
  SERVICE = 'SERVICE',           // Phiếu thu tiền dịch vụ kỹ thuật (XN + chuyên khoa)
  PHARMACY = 'PHARMACY',         // Phiếu thu tiền thuốc
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  INSURANCE = 'INSURANCE',
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  itemName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  isLab: boolean;
  labOrderId?: string;
  createdAt: string;
  updatedAt: string;
  labOrder?: LabOrderForBilling;
  visitServiceOrder?: VisitServiceOrderForBilling;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amountPaid: number;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  isInsurance: boolean;
  labOrderId?: string;
  createdAt: string;
}

export interface InvoiceBooking {
  id: string;
  status?: string;
  patientProfile?: {
    id: string;
    fullName: string;
    patientCode?: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
  };
  doctor?: {
    fullName: string;
  };
  service?: {
    id: string;
    name: string;
  };
  queueRecord?: {
    queuePosition: number;
    estimatedWaitMinutes: number;
  };
  room?: {
    id: string;
    name: string;
  };
  medicalRecord?: {
    id: string;
    visitStep: string;
  };
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  bookingId: string;
  invoiceType: InvoiceType;
  status: InvoiceStatus;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  patientCoPayment: number;
  insuranceAmount: number;
  notes?: string;
  issuedAt?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
  items: InvoiceItem[];
  payments: Payment[];
  booking?: InvoiceBooking;
}

export interface LabOrderForBilling {
  id: string;
  bookingId: string;
  testName: string;
  testDescription?: string;
  status: string;
  queueNumber?: number;
  suggestedOrder?: number;
  groupKey?: string;
  roomName?: string;
  orderedAt: string;
  createdAt: string;
  service?: {
    id: string;
    name: string;
    preparationNotes?: string;
    category?: {
      name: string;
      code: string;
    };
  };
}

export interface VisitServiceOrderForBilling {
  id: string;
  status: string;
  queueNumber?: number;
  suggestedOrder?: number;
  groupKey?: string;
  performer?: {
    id: string;
    fullName: string;
  };
  service?: {
    id: string;
    name: string;
    preparationNotes?: string;
    category?: {
      name: string;
      code: string;
    };
  };
}

export interface ListInvoicesParams {
  status?: InvoiceStatus;
  invoiceType?: InvoiceType;
  patientProfileId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginationData {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const billingApi = {

  // List invoices for the logged-in patient
  listMyInvoices: async (params?: ListInvoicesParams): Promise<{ invoices: Invoice[], pagination: PaginationData }> => {
    const response = await apiClient.get<ApiResponse<unknown>>('/billing/my-invoices', { params });
    const adapted = adaptPaginatedResponse<Invoice>(response.data.data, 'invoices');
    return {
      invoices: adapted.items,
      pagination: adapted.pagination,
    };
  },
};
