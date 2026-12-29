import { useEffect, useMemo, useRef, useState } from 'react';
import { useFormat } from '@/hooks/useFormat';
import { medicalRecordsApi } from '@/features/medical-records/api/medical-records';
import { useApiData } from '@/hooks/useApiData';
import { DEFAULT_PAGE_SIZE } from '@/lib/utils/pagination';
import type { PatientHistoryItem, VisitStatusFilter } from '../types/history.types';
import { filterVisits, groupVisitsByMonth } from '../utils/visit-history.utils';

/** Paginated visit history. Status and search filters apply to the loaded page only. */
export function usePatientHistory() {
  const formats = useFormat();
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState<VisitStatusFilter>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedVisitId, setExpandedVisitId] = useState<string | null>(null);

  const { data, isLoading } = useApiData(
    () => medicalRecordsApi.getMyVisits(currentPage, DEFAULT_PAGE_SIZE),
    null,
    [currentPage],
  );

  const visits = useMemo<PatientHistoryItem[]>(() => data?.items || [], [data?.items]);
  const total = data?.pagination?.total ?? 0;

  // Auto-expand the first visit only once, after the first load
  const hasInitialized = useRef(false);
  useEffect(() => {
    if (visits.length > 0 && !hasInitialized.current) {
      const timer = setTimeout(() => setExpandedVisitId(visits[0].id), 0);
      hasInitialized.current = true;
      return () => clearTimeout(timer);
    }
  }, [visits]);

  const groupedVisits = useMemo(
    () => groupVisitsByMonth(filterVisits(visits, activeFilter, searchTerm), formats),
    [visits, activeFilter, searchTerm, formats],
  );

  const toggleVisit = (id: string) => setExpandedVisitId((prev) => (prev === id ? null : id));

  return {
    groupedVisits,
    isEmpty: visits.length === 0,
    isLoading,
    total,
    totalPages: Math.ceil(total / DEFAULT_PAGE_SIZE),
    currentPage,
    setCurrentPage,
    activeFilter,
    setActiveFilter,
    searchTerm,
    setSearchTerm,
    expandedVisitId,
    toggleVisit,
  };
}
