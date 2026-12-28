import { format, isValid } from 'date-fns';
import { vi } from 'date-fns/locale';
import type { PatientHistoryItem, VisitLabResult, VisitStatusFilter } from '../types/history.types';

/** Lab orders take priority; older visits only have service orders. */
export function getVisitLabResults(visit: PatientHistoryItem): VisitLabResult[] {
  if (visit.labOrders?.length) {
    return visit.labOrders.map((order) => ({
      id: order.id,
      testName: order.testName || order.service?.name,
      status: order.status,
      resultText: order.result?.resultText,
      resultFileUrl: order.result?.resultFileUrl,
      isAbnormal: order.result?.isAbnormal === true,
      abnormalNote: order.result?.abnormalNote,
    }));
  }

  return (visit.visitServiceOrders ?? []).map((order) => ({
    id: order.id,
    testName: order.service?.name || 'Xét nghiệm / Thăm khám',
    status: order.status,
    resultText: order.resultText,
    resultFileUrl: order.resultFileUrl,
    isAbnormal: order.isAbnormal === true,
  }));
}

function matchesStatus(visit: PatientHistoryItem, filter: VisitStatusFilter): boolean {
  const bookingStatus = visit.booking?.status || 'COMPLETED';
  const isCompleted = bookingStatus === 'COMPLETED' || visit.visitStep === 'COMPLETED';

  switch (filter) {
    case 'COMPLETED':
      return isCompleted;
    case 'CANCELLED':
      return bookingStatus === 'CANCELLED';
    case 'PENDING':
      return !isCompleted && bookingStatus !== 'CANCELLED';
    default:
      return true;
  }
}

function matchesSearch(visit: PatientHistoryItem, searchTerm: string): boolean {
  if (!searchTerm.trim()) return true;
  const query = searchTerm.toLowerCase();
  return [visit.booking?.service?.name, visit.booking?.doctor?.fullName, visit.diagnosisName].some(
    (field) => field?.toLowerCase().includes(query),
  );
}

export function filterVisits(
  visits: PatientHistoryItem[],
  filter: VisitStatusFilter,
  searchTerm: string,
): PatientHistoryItem[] {
  return visits.filter((visit) => matchesStatus(visit, filter) && matchesSearch(visit, searchTerm));
}

/** Group visits under a localized month heading, keeping their order. */
export function groupVisitsByMonth(
  visits: PatientHistoryItem[],
  locale: string,
): Record<string, PatientHistoryItem[]> {
  const groups: Record<string, PatientHistoryItem[]> = {};
  for (const visit of visits) {
    const date = new Date(visit.createdAt);
    if (!isValid(date)) continue;
    const month =
      locale === 'vi'
        ? `Tháng ${format(date, 'M')} · ${format(date, 'yyyy')}`
        : format(date, 'MMMM yyyy');
    (groups[month] ??= []).push(visit);
  }
  return groups;
}

export function formatVisitDate(value: string | null | undefined, locale: string): string {
  if (!value) return '—';
  const date = new Date(value);
  if (!isValid(date)) return '—';
  return format(date, 'dd/MM/yyyy · HH:mm', { locale: locale === 'vi' ? vi : undefined });
}
