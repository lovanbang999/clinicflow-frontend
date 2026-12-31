import { apiClient } from '@/lib/api/client';
import { dataOf, filled } from '@/lib/api/data';
import type {
  BookingOptions,
  CancelReason,
  Consents,
  DataRequestKind,
  FamilyMember,
  FollowUp,
  HomeData,
  LatestResult,
  MyAccount,
  MyAppointment,
  MyMedicines,
  MyVisit,
  MyVisitDetail,
  NewPerson,
  NewTime,
  VisitBill,
} from './types';

const textOf = async (request: Promise<{ data: string }>) => (await request).data;
const paper = (path: string, language?: string) =>
  textOf(
    apiClient.get<string>(path, {
      responseType: 'text',
      ...(language && { headers: { 'Accept-Language': language } }),
    }),
  );

export type PaperKind = 'RECORD' | 'PRESCRIPTION' | 'SUMMARY' | 'TRANSFER';

/** Everything the person who signed in may see and do, for the whole family. */
export const meApi = {
  home: () => dataOf<HomeData>(apiClient.get('me/home')),

  people: () => dataOf<FamilyMember[]>(apiClient.get('me/people')),
  addPerson: (person: NewPerson) => dataOf<FamilyMember[]>(apiClient.post('me/people', filled(person))),
  removePerson: (linkId: string) => dataOf<FamilyMember[]>(apiClient.delete(`me/people/${linkId}`)),

  bookingOptions: () => dataOf<BookingOptions>(apiClient.get('me/booking-options')),
  appointments: () =>
    dataOf<{ upcoming: MyAppointment[]; ended: MyAppointment[]; followUps: FollowUp[] }>(
      apiClient.get('me/appointments'),
    ),
  appointment: (id: string) => dataOf<MyAppointment>(apiClient.get(`me/appointments/${id}`)),
  book: (input: NewTime & { patientProfileId: string; reason?: string }) =>
    dataOf<MyAppointment>(apiClient.post('me/appointments', filled(input))),
  move: (id: string, time: NewTime) => dataOf<MyAppointment>(apiClient.patch(`me/appointments/${id}/time`, time)),
  cancel: (id: string, reason: CancelReason) =>
    dataOf<MyAppointment>(apiClient.post(`me/appointments/${id}/cancel`, { reason })),
  dropService: (id: string, itemId: string) =>
    dataOf<MyAppointment>(apiClient.delete(`me/appointments/${id}/services/${itemId}`)),
  /** The appointment is made at once. A doctor looks at the services later. */
  askServices: (
    input: NewTime & {
      patientProfileId: string;
      serviceIds: string[];
      hasSymptoms: boolean;
      mayBePregnant?: boolean;
      hasDiabetes?: boolean;
      note?: string;
    },
  ) => dataOf<{ id: string; booking: { id: string } }>(apiClient.post('service-requests', filled(input))),

  visits: () => dataOf<MyVisit[]>(apiClient.get('me/visits')),
  visit: (id: string) => dataOf<MyVisitDetail>(apiClient.get(`me/visits/${id}`)),
  results: () => dataOf<LatestResult[]>(apiClient.get('me/results')),
  document: (visitId: string, kind: PaperKind, language?: string) =>
    paper(`visits/${visitId}/document?kind=${kind}`, language),

  medicines: () => dataOf<MyMedicines>(apiClient.get('me/medicines')),
  reportAllergy: (input: { patientProfileId: string; substance: string; reaction?: string }) =>
    dataOf<null>(apiClient.post('me/allergies', filled(input))),

  invoices: () => dataOf<VisitBill[]>(apiClient.get('me/invoices')),
  receipt: (id: string) => paper(`me/receipts/${id}/print`),
  taxInvoice: (id: string) => paper(`me/tax-invoices/${id}/print`),

  account: () => dataOf<MyAccount>(apiClient.get('me/account')),
  setConsents: (consents: Consents) => dataOf<MyAccount>(apiClient.put('me/consents', consents)),
  askAboutData: (kind: DataRequestKind, detail: string) =>
    dataOf<MyAccount>(apiClient.post('me/data-requests', { kind, detail })),
};
