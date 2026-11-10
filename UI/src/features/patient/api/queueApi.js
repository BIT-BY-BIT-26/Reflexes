import { apiClient } from './client';

export const queueApi = {
  async getActiveQueue() {
    try {
      const response = await apiClient.get('/patients/active-queue-status');
      return response.data;
    } catch (err) {
      console.warn('getActiveQueue API error:', err?.response?.data || err?.message);
      return {
        success: false,
        hasActiveQueue: false,
        error: err?.response?.data?.message || err?.message,
      };
    }
  },
};
