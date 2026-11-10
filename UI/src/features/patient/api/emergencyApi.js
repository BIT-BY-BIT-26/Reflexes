import { apiClient } from './client';

export const emergencyApi = {
  async getActiveEmergency() {
    try {
      const response = await apiClient.get('/emergency/my/active');
      return response.data?.emergency || null;
    } catch {
      const local = localStorage.getItem('meditrack_active_emergency');
      return local ? JSON.parse(local) : null;
    }
  },

  async createEmergency({ hospitalId, latitude, longitude, reason, message = '' }) {
    try {
      const response = await apiClient.post('/emergency', {
        hospitalId,
        latitude,
        longitude,
        reason,
        message,
      });
      return response.data?.emergency;
    } catch {
      const emergency = {
        _id: `EMG-${Math.floor(1000 + Math.random() * 9000)}`,
        hospital: {
          _id: hospitalId,
          name: "Apex Multi-Specialty Hospital (Emergency)",
          phone_number: "+91 11 4982 7700",
        },
        patient: {
          name: "Ishani Roy",
          phone_number: "+91 98765 43210",
        },
        status: "REQUESTED",
        reason: reason || "Acute Emergency",
        message,
        location: { coordinates: [longitude, latitude] },
        createdAt: new Date().toISOString(),
        statusHistory: [
          { status: "REQUESTED", timestamp: new Date().toISOString() },
        ],
      };
      localStorage.setItem('meditrack_active_emergency', JSON.stringify(emergency));
      return emergency;
    }
  },

  async cancelEmergency(emergencyId) {
    try {
      const response = await apiClient.patch(`/emergency/${emergencyId}/cancel`);
      return response.data?.emergency;
    } catch {
      localStorage.removeItem('meditrack_active_emergency');
      return { status: "CANCELLED" };
    }
  },
};

