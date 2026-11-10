import { create } from 'zustand';
import { emergencyApi } from '../api/emergencyApi';
import { socketService } from '../sockets/socketService';

export const useEmergencyStore = create((set, get) => ({
  emergency: null,
  loading: false,
  error: null,
  hasActive: false,

  loadActive: async () => {
    set({ loading: true, error: null });
    try {
      const active = await emergencyApi.getActiveEmergency();
      const isActive = !!active && active.status !== 'COMPLETED' && active.status !== 'CANCELLED';
      set({
        emergency: active,
        hasActive: isActive,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },

  sendEmergency: async ({ hospitalId, latitude, longitude, reason, message }) => {
    set({ loading: true, error: null });
    try {
      const created = await emergencyApi.createEmergency({
        hospitalId,
        latitude,
        longitude,
        reason,
        message,
      });

      set({
        emergency: created,
        hasActive: true,
        loading: false,
      });
      return true;
    } catch (err) {
      set({
        error: err.message || 'Failed to dispatch emergency request',
        loading: false,
      });
      return false;
    }
  },

  cancelEmergency: async () => {
    const emg = get().emergency;
    if (!emg?._id) return false;

    set({ loading: true });
    try {
      await emergencyApi.cancelEmergency(emg._id);
      set({
        emergency: { ...emg, status: 'CANCELLED' },
        hasActive: false,
        loading: false,
      });
      return true;
    } catch (err) {
      set({
        error: err.message || 'Failed to cancel',
        loading: false,
      });
      return false;
    }
  },

  updateStatus: (newStatus) => {
    set((state) => {
      if (!state.emergency) return state;
      const history = state.emergency.statusHistory || [];
      const updatedHistory = [...history, { status: newStatus, timestamp: new Date().toISOString() }];

      return {
        emergency: {
          ...state.emergency,
          status: newStatus,
          statusHistory: updatedHistory,
        },
        hasActive: newStatus !== 'COMPLETED' && newStatus !== 'CANCELLED',
      };
    });
  },
}));

