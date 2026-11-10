import { create } from 'zustand';
import { authApi } from '../api/authApi';
import { socketService } from '../sockets/socketService';

export const useAuthStore = create((set, get) => ({
  user: (() => {
    try {
      const saved = localStorage.getItem('meditrack_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })(),
  token: localStorage.getItem('meditrack_token') || null,
  loading: false,
  error: null,
  isLoggedIn: !!localStorage.getItem('meditrack_token'),

  // Register Patient (Database persistence)
  // Does NOT auto-login, allowing explicit signup -> login flow requested by user
  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.register(data);
      set({ loading: false });
      return {
        success: true,
        msg: res.msg || 'Patient registered successfully in database',
        user: res.user,
        role: res.role || 'PATIENT',
      };
    } catch (err) {
      const errorMsg = typeof err === 'string' ? err : err.message || 'Registration failed';
      set({ error: errorMsg, loading: false });
      return { success: false, error: errorMsg };
    }
  },

  // Login Patient (Database validation & JWT issue)
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await authApi.login(email, password);
      if (res.token) {
        localStorage.setItem('meditrack_token', res.token);

        const userData = {
          id: res.user?.id,
          patientId: res.user?.patientId,
          name: res.user?.name,
          email: res.user?.email || email,
          role: res.role || 'PATIENT',
          phone: res.user?.phone_number || res.user?.phone || '',
          bloodGroup: res.user?.bloodGroup || '',
          dob: res.user?.dob || '',
          gender: res.user?.gender || '',
        };

        localStorage.setItem('meditrack_user', JSON.stringify(userData));

        set({
          user: userData,
          token: res.token,
          isLoggedIn: true,
          loading: false,
          error: null,
        });

        socketService.connect(res.token);
        return { success: true, user: userData, role: res.role };
      }

      throw new Error(res.msg || 'Login failed');
    } catch (err) {
      const errorMsg = typeof err === 'string' ? err : err.message || 'Invalid email or password';
      set({
        error: errorMsg,
        loading: false,
      });
      return { success: false, error: errorMsg };
    }
  },

  // Try auto-login from stored session
  tryAutoLogin: async () => {
    const savedToken = localStorage.getItem('meditrack_token');
    if (!savedToken) return false;

    try {
      set({ loading: true });
      const res = await authApi.getProfile();
      if (res?.user) {
        const userData = {
          id: res.user.id || res.user._id,
          patientId: res.user.patientId,
          name: res.user.name,
          email: res.user.email,
          role: res.user.role || 'PATIENT',
          phone: res.user.phone_number || '',
        };
        localStorage.setItem('meditrack_user', JSON.stringify(userData));
        set({
          user: userData,
          token: savedToken,
          isLoggedIn: true,
          loading: false,
        });
        socketService.connect(savedToken);
        return true;
      }
    } catch (err) {
      console.warn('Auto login verification failed:', err.message);
    }

    set({ loading: false });
    return false;
  },

  // Update profile
  updateProfile: (updatedData) => {
    set((state) => {
      const updated = { ...state.user, ...updatedData };
      localStorage.setItem('meditrack_user', JSON.stringify(updated));
      return { user: updated };
    });
  },

  updateUser: (updatedData) => {
    set((state) => {
      const updated = { ...state.user, ...updatedData };
      localStorage.setItem('meditrack_user', JSON.stringify(updated));
      return { user: updated };
    });
  },

  // Logout
  logout: () => {
    localStorage.removeItem('meditrack_token');
    localStorage.removeItem('meditrack_user');
    socketService.disconnect();
    set({
      user: null,
      token: null,
      isLoggedIn: false,
      error: null,
    });
  },
}));
