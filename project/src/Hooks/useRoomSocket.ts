import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { WSEvent } from "../types";

const WS_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Singleton socket instance
let globalSocket: Socket | null = null;

export function useRoomSocket(
  roomId: string | null,
  onUpdate?: (event: WSEvent) => void
) {
  const callbackRef = useRef(onUpdate);
  callbackRef.current = onUpdate;

  useEffect(() => {
    if (!roomId) return;

    // Reuse existing socket
    if (!globalSocket) {
      globalSocket = io(WS_URL, {
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });
    }

    const socket = globalSocket;

    const handleUpdate = (data: WSEvent) => {
      // Only process events for this specific room
      if (data.roomId && data.roomId !== roomId) return;
      callbackRef.current?.(data);
    };

    socket.emit("subscribe", roomId);
    socket.on("update", handleUpdate);

    return () => {
      socket.emit("unsubscribe", roomId);
      socket.off("update", handleUpdate);
    };
  }, [roomId]);

  return { isConnected: true };
}
