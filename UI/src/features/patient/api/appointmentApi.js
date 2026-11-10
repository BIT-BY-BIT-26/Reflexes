import { apiClient } from './client';

export const appointmentApi = {
  async getMyAppointments() {
    try {
      const response = await apiClient.get('/appointments/my/patients');
      return response.data?.appointments || [];
    } catch (err) {
      console.error('Failed to fetch patient appointments:', err);
      return [];
    }
  },

  async createAppointment({ doctorId, date, appointmentType = 'offline', reason = 'General Consultation', description = '' }) {
    try {
      const response = await apiClient.post('/appointments', {
        doctor: doctorId,
        date: new Date(date).toISOString(),
        appointmentType,
        reason,
        description,
      });
      return response.data;
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.msg || err.message || 'Failed to book appointment';
      throw new Error(msg);
    }
  },

  async cancelAppointment(id) {
    const response = await apiClient.patch(`/appointments/${id}/cancel`);
    return response.data;
  },
};
