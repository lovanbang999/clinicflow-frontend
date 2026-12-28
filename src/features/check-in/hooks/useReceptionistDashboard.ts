'use client';

import { useState, useCallback, useEffect } from 'react';
import { bookingsApi, ReceptionistStatsResponse } from '@/features/booking/api/bookings';
import { queueApi, QueueRecord } from '@/features/queue/api/queue';
import { Booking, BookingStatus } from '@/types';
import { useApiHandler } from '@/hooks/useApiHandler';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { getClinicDateString } from '@/lib/utils/clinic-date';

const FINISHED = [BookingStatus.COMPLETED, BookingStatus.CANCELLED, BookingStatus.NO_SHOW];

export const useReceptionistDashboard = () => {
  // Stats
  const [stats, setStats] = useState<ReceptionistStatsResponse | null>(null);
  const { execute: executeStats, isLoading: loadingStats } = useApiHandler();

  // Upcoming Bookings (Today's Confirmed)
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const { execute: executeUpcoming, isLoading: loadingUpcoming } = useApiHandler();

  // Live Queue
  const [queueRecords, setQueueRecords] = useState<QueueRecord[]>([]);
  const { execute: executeQueue, isLoading: loadingQueue } = useApiHandler();

  // Search & Check-in
  const [searchResults, setSearchResults] = useState<Booking[]>([]);
  const { execute: executeSearch, isLoading: loadingSearch } = useApiHandler();
  const { execute: executeCheckIn, isLoading: isCheckingIn } = useApiHandler();
  const { execute: executePromote } = useApiHandler();

  /**
   * Fetch today's summary stats
   */
  const fetchStats = useCallback(async () => {
    const data = await executeStats(() => bookingsApi.getReceptionistStats());
    if (data) setStats(data);
  }, [executeStats]);

  /**
   * Fetch today's confirmed bookings that are NOT yet checked-in
   */
  const fetchUpcoming = useCallback(async () => {
    const res = await executeUpcoming(() => bookingsApi.getAll({
      date: getClinicDateString(),
      status: BookingStatus.CONFIRMED,
      limit: 50,
    }));
    if (res) setUpcomingBookings(res.bookings || []);
  }, [executeUpcoming]);

  /**
   * Fetch all patients currently in the queue
   */
  const fetchQueue = useCallback(async () => {
    const res = await executeQueue(() => queueApi.getAll({ limit: 100 }));
    if (res) setQueueRecords((res.queueRecords || []).filter((record) => !FINISHED.includes(record.booking.status)));
  }, [executeQueue]);

  /**
   * Search for confirmed bookings to check-in
   */
  const searchBookings = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    const res = await executeSearch(() => bookingsApi.getAll({
      search: query,
      status: BookingStatus.CONFIRMED,
      limit: 10,
    }));
    if (res) setSearchResults(res.bookings || []);
  }, [executeSearch]);

  /**
   * Perform check-in for a booking
   */
  const checkIn = useCallback(async (bookingId: string) => {
    return executeCheckIn(
      async () => {
        const res = await bookingsApi.checkIn(bookingId);
        // Refresh data
        void fetchStats();
        void fetchUpcoming();
        void fetchQueue();
        setSearchResults(prev => prev.filter(b => b.id !== bookingId));
        return res;
      },
      {
        onSuccess: () => {
          // Dynamic success message is handled better by specifying onSuccessMsg if static
          // or custom toast if dynamic. Since we want the queue number, use custom toasts.
        },
        onSuccessMsg: 'checkInSuccess', // Simplified, details in backend message usually
        errorFallbackMsg: 'checkInError'
      }
    );
  }, [executeCheckIn, fetchStats, fetchUpcoming, fetchQueue]);

  /**
   * Manually promote a booking in the queue
   */
  const promoteQueue = useCallback(async (bookingId: string, reason?: string) => {
    await executePromote(
      () => queueApi.promote(bookingId, reason),
      {
        onSuccessMsg: 'prioritizePatientSuccess',
        errorFallbackMsg: 'prioritizePatientError',
        onSuccess: () => fetchQueue()
      }
    );
  }, [executePromote, fetchQueue]);

  const refreshAll = useCallback(() => {
    void fetchStats();
    void fetchUpcoming();
    void fetchQueue();
  }, [fetchStats, fetchUpcoming, fetchQueue]);

  // WebSocket Notifications for auto-refresh
  const { onNewNotification } = useNotifications();
  useEffect(() => {
    const unsub = onNewNotification(() => {
      // Refresh relevant data based on notification type if needed
      // For now, refresh all for simplicity when receptionist gets a notification
      refreshAll();
    });
    return unsub;
  }, [onNewNotification, refreshAll]);

  // Initial load and auto-refresh every 60 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      refreshAll();
    }, 0);

    const interval = setInterval(() => {
      refreshAll();
    }, 60000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [refreshAll]);

  return {
    stats,
    loadingStats,
    upcomingBookings,
    loadingUpcoming,
    queueRecords,
    loadingQueue,
    searchResults,
    loadingSearch,
    isCheckingIn,
    fetchStats,
    fetchUpcoming,
    fetchQueue,
    searchBookings,
    checkIn,
    promoteQueue,
    refreshAll,
  };
};
