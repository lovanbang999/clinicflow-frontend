import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';

export type QueueUpdateType = 'CHECK_IN' | 'PROMOTED' | 'NO_SHOW' | 'UPDATE';

export interface QueueUpdatePayload {
  type: QueueUpdateType;
  doctorId: string;
  data: unknown;
}

export const useQueueSocket = (
  doctorId?: string,
  onQueueUpdate?: (payload: QueueUpdatePayload) => void,
) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const token = useAuthStore((state) => state.accessToken);

  const callbackRef = useRef(onQueueUpdate);
  useEffect(() => {
    callbackRef.current = onQueueUpdate;
  });

  useEffect(() => {
    if (!token) {
      return;
    }

    const socketInstance = io(`${SOCKET_URL}/queue`, {
      transports: ['websocket'],
      autoConnect: true,
      auth: {
        token,
      },
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      if (doctorId) {
        socketInstance.emit('joinDoctorRoom', doctorId);
      }
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('[QueueSocket] Connection error:', error);
    });

    socketInstance.on('error', (err) => {
      console.error('[QueueSocket] Socket error:', err);
    });

    socketInstance.on('queueUpdated', (payload: QueueUpdatePayload) => {
      if (callbackRef.current) {
        callbackRef.current(payload);
      }
    });

    socketRef.current = socketInstance;

    if (socketInstance.connected && doctorId) {
      socketInstance.emit('joinDoctorRoom', doctorId);
    }

    return () => {
      if (doctorId && socketInstance.connected) {
        socketInstance.emit('leaveDoctorRoom', doctorId);
      }
      socketInstance.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [token, doctorId]);

  return {
    isConnected,
  };
};

