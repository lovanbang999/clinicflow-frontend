import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL, socketAuth } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';

export interface NewLabOrderPayload {
  labOrderIds: string[];
  patientName: string;
  invoiceId: string;
}

export interface LabResultCompletedPayload {
  labOrderId: string;
  testName: string;
}

export const useLabOrderSocket = () => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  // Only whether there is one: a renewed token must not restart the socket
  const isSignedIn = useAuthStore((state) => state.accessToken !== null);

  useEffect(() => {
    if (!isSignedIn) return;

    const socket = io(`${SOCKET_URL}/lab-orders`, {
      transports: ['websocket'],
      autoConnect: true,
      auth: socketAuth,
    });

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('joinLabRoom');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('connect_error', (err) => {
      console.error('[LabOrderSocket] connection error:', err);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [isSignedIn]);

  const onNewLabOrder = useCallback(
    (callback: (payload: NewLabOrderPayload) => void) => {
      const socket = socketRef.current;
      if (!socket) return;

      socket.on('newLabOrder', callback);
      return () => {
        socket.off('newLabOrder', callback);
      };
    },
    [],
  );

  /** Doctor: join a booking-specific room to receive lab result notifications */
  const joinBookingLabRoom = useCallback((bookingId: string) => {
    socketRef.current?.emit('joinBookingLabRoom', bookingId);
  }, []);

  /** Doctor: leave a booking-specific room (call on unmount) */
  const leaveBookingLabRoom = useCallback((bookingId: string) => {
    socketRef.current?.emit('leaveBookingLabRoom', bookingId);
  }, []);

  /** Doctor: subscribe to labResultCompleted event for a booking */
  const onLabResultCompleted = useCallback(
    (callback: (payload: LabResultCompletedPayload) => void) => {
      const socket = socketRef.current;
      if (!socket) return;

      socket.on('labResultCompleted', callback);
      return () => {
        socket.off('labResultCompleted', callback);
      };
    },
    [],
  );

  /** Subscription for receptionist to refresh billing list when a new lab order syncs an invoice */
  const onBillingRefresh = useCallback(
    (callback: (payload: { bookingId: string }) => void) => {
      const socket = socketRef.current;
      if (!socket) return;

      socket.on('billing_list_refresh', callback);
      return () => {
        socket.off('billing_list_refresh', callback);
      };
    },
    [],
  );

  return { 
    isConnected, 
    onNewLabOrder, 
    joinBookingLabRoom, 
    leaveBookingLabRoom, 
    onLabResultCompleted,
    onBillingRefresh 
  };
};
