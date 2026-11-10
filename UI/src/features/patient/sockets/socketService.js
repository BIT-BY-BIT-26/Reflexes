import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utils/constants';

class SocketService {
  constructor() {
    this.socket = null;
    this.token = null;
    this.listeners = new Map();
  }

  connect(token) {
    const activeToken = token || localStorage.getItem('meditrack_token') || localStorage.getItem('token');
    if (!activeToken) return;

    if (this.socket && this.token === activeToken) {
      if (!this.socket.connected) {
        this.socket.connect();
      }
      return;
    }

    if (this.socket) {
      this.disconnect();
    }

    this.token = activeToken;

    try {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
        auth: { token: activeToken },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('✅ Socket connected to backend');
        this.socket.emit('patient-join');
      });

      this.socket.on('connect_error', (err) => {
        console.warn('Socket connect error:', err.message);
      });

      this.socket.on('disconnect', () => {
        console.log('🟥 Socket disconnected');
      });

      // Re-register any queued listeners
      this.listeners.forEach((callbacks, event) => {
        callbacks.forEach((cb) => {
          this.socket.on(event, cb);
        });
      });
    } catch (e) {
      console.warn('Socket initialization error:', e);
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      if (callback) {
        this.listeners.get(event).delete(callback);
        if (this.socket) {
          this.socket.off(event, callback);
        }
      } else {
        this.listeners.delete(event);
        if (this.socket) {
          this.socket.off(event);
        }
      }
    }
  }

  joinDoctor(doctorId) {
    if (this.socket && doctorId) {
      this.socket.emit('joinDoctor', doctorId);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.token = null;
    }
  }
}

export const socketService = new SocketService();

