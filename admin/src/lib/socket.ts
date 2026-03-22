import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';

type NSPath = '/tracking' | '/bookings' | '/admin' | '/alerts';

const sockets = new Map<NSPath, Socket>();

function getAuthToken(): string | null {
  return useAuthStore.getState().token;
}

export function getSocket(ns: NSPath): Socket {
  if (sockets.has(ns)) return sockets.get(ns)!;

  const socket = io(`${SOCKET_URL}${ns}`, {
    transports: ['websocket', 'polling'],
    autoConnect: false,
    auth: () => {
      const token = getAuthToken();
      return token ? { token } : {};
    },
  });

  socket.on('connect_error', (err) => {
    console.warn(`[socket${ns}] connection error:`, err.message);
  });

  sockets.set(ns, socket);
  return socket;
}

export function connectSocket(ns: NSPath): Socket {
  const socket = getSocket(ns);
  if (!socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket(ns: NSPath): void {
  const socket = sockets.get(ns);
  if (socket) {
    socket.disconnect();
    sockets.delete(ns);
  }
}

export function disconnectAll(): void {
  sockets.forEach(s => s.disconnect());
  sockets.clear();
}
