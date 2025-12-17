import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { WSEvent } from '../types';

const WS_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function useRoomSocket(roomId: string | null, onUpdate?: (event: WSEvent) => void) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!roomId) return;

    const socket = io(WS_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('subscribe', roomId);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('update', (data: WSEvent) => {
      onUpdate?.(data);
    });

    return () => {
      if (roomId) {
        socket.emit('unsubscribe', roomId);
      }
      socket.disconnect();
    };
  }, [roomId, onUpdate]);

  return { isConnected };
}