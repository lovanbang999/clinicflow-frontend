'use client';

import { useState, useCallback, useEffect } from 'react';
import { QueueRecord, queueApi, QueueStats } from '@/features/queue/api/queue';
import { bookingsApi } from '@/features/booking/api/bookings';
import { useQueueSocket } from '@/features/queue/hooks/useQueueSocket';
import { format } from 'date-fns';
import { useApiHandler } from '@/hooks/useApiHandler';
import { useErrorText } from '@/hooks/useErrorText';
import { useLiveData } from '@/hooks/useLiveData';

export function useQueue(doctorId?: string) {
  const [queueItems, setQueueItems] = useState<QueueRecord[]>([]);
  const [stats, setStats] = useState<QueueStats | null>(null);
  const { execute: executeFetch, isLoading } = useApiHandler();
  const { execute: executeAction } = useApiHandler();
  const [error, setError] = useState<string | null>(null);
  const { errorText } = useErrorText();

  /** `quiet` keeps old rows on screen without a message when the reload fails. */
  const fetchQueueData = useCallback(async ({ quiet = false } = {}) => {
    if (!doctorId) return;

    setError(null);
    const today = format(new Date(), 'yyyy-MM-dd');
    
    const data = await executeFetch(
      async () => {
        const [queueRes, completedRes, awaitingResultsRes, inProgressRes, statsRes] = await Promise.all([
          queueApi.getAll({ doctorId, date: today, limit: 50 }),
          bookingsApi.getAll({ doctorId, date: today, status: 'COMPLETED', limit: 100 }),
          // B7 — also fetch AWAITING_RESULTS bookings: patients who have finished labs
          // and need to return to the consulting doctor to review results and get prescription.
          // These bookings no longer have a BookingQueue record (it was removed at assignSpecialistService),
          // so we fetch them separately and inject them as synthetic QueueRecord objects.
          bookingsApi.getAll({ doctorId, date: today, status: 'AWAITING_RESULTS', limit: 50 }),
          // Catch IN_PROGRESS bookings that might have lost their queue record (e.g., after returning from labs
          // and being called again, but the doctor exited the consultation screen).
          bookingsApi.getAll({ doctorId, date: today, status: 'IN_PROGRESS', limit: 50 }),
          queueApi.getStatistics(doctorId, today)
        ]);

        const activeQueue = queueRes.queueRecords || [];
        
        // Transform completed bookings into QueueRecord format for UI compatibility
        const completedQueue: QueueRecord[] = (completedRes.bookings || []).map(booking => ({
          id: `completed-${booking.id}`,
          bookingId: booking.id,
          doctorId: booking.doctorId,
          queueDate: today,
          queuePosition: 0,
          estimatedWaitMinutes: 0,
          isPreBooked: booking.startTime !== null,
          booking: booking
        }));

        // B7 — Transform AWAITING_RESULTS bookings into synthetic QueueRecord objects.
        const awaitingResultsQueue: QueueRecord[] = (awaitingResultsRes.bookings || []).map(booking => ({
          id: `awaiting-${booking.id}`,
          bookingId: booking.id,
          doctorId: booking.doctorId,
          queueDate: today,
          queuePosition: 999, // Not in consultation queue — show after active items
          estimatedWaitMinutes: 0,
          isPreBooked: booking.startTime !== null,
          booking: booking,
        }));

        // Transform IN_PROGRESS bookings into synthetic QueueRecord objects.
        const inProgressQueue: QueueRecord[] = (inProgressRes.bookings || []).map(booking => ({
          id: `inprogress-${booking.id}`,
          bookingId: booking.id,
          doctorId: booking.doctorId,
          queueDate: today,
          queuePosition: 0,
          estimatedWaitMinutes: 0,
          isPreBooked: booking.startTime !== null,
          booking: booking,
        }));

        // Merge all lists, avoiding duplicates (active queue takes priority)
        const merged = [...activeQueue];
        [...completedQueue, ...awaitingResultsQueue, ...inProgressQueue].forEach(item => {
          if (!merged.find(m => m.bookingId === item.bookingId)) {
            merged.push(item);
          }
        });

        return { items: merged, stats: statsRes };
      },
      { 
        errorFallbackMsg: 'fetchQueueDataError',
        showErrorToast: !quiet,
        onError: (err) => {
          if (!quiet) setError(errorText(err));
        },
      }
    );

    if (data) {
      setQueueItems(data.items);
      setStats(data.stats);
    }
  }, [doctorId, executeFetch, errorText]);

  const { isConnected } = useQueueSocket(doctorId, () => void fetchQueueData({ quiet: true }));
  const { isLost } = useLiveData(isConnected, () => void fetchQueueData({ quiet: true }));

  // Initial fetch and fetch when doctor changes
  useEffect(() => {
    if (doctorId) {
      const timer = setTimeout(() => {
        void fetchQueueData();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [doctorId, fetchQueueData]);

  const callPatient = useCallback(async (bookingId: string) => {
    await executeAction(
      () => bookingsApi.startExamination(bookingId),
      {
        onSuccessMsg: 'callPatientSuccess',
        errorFallbackMsg: 'callPatientError',
        onSuccess: () => fetchQueueData()
      }
    );
  }, [executeAction, fetchQueueData]);

  const completeVisit = useCallback(async (bookingId: string) => {
    await executeAction(
      () => bookingsApi.complete(bookingId),
      {
        onSuccessMsg: 'consultationCompleted',
        errorFallbackMsg: 'completeVisitError',
        onSuccess: () => fetchQueueData()
      }
    );
  }, [executeAction, fetchQueueData]);

  const markNoShow = useCallback(async (bookingId: string) => {
    await executeAction(
      () => bookingsApi.markNoShow(bookingId),
      {
        onSuccessMsg: 'markNoShowSuccess',
        errorFallbackMsg: 'markNoShowError',
        onSuccess: () => fetchQueueData()
      }
    );
  }, [executeAction, fetchQueueData]);

  return {
    queueItems,
    stats,
    isLoading: isLoading && queueItems.length === 0,
    error: error,
    isConnected,
    isLost,
    fetchQueueData,
    callPatient,
    completeVisit,
    markNoShow
  };
}
