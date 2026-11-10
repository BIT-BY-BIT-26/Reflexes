import { apiClient } from './client';
import { MOCK_REPORTS } from './mockData';

export const reportApi = {
  async fetchMyReports() {
    try {
      const response = await apiClient.get('/patients/get-my-reports');
      return response.data?.reports || MOCK_REPORTS;
    } catch {
      const local = JSON.parse(localStorage.getItem('meditrack_reports') || '[]');
      return [...local, ...MOCK_REPORTS];
    }
  },

  async uploadReport({ title, type, file }) {
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('type', type);
      formData.append('file', file);

      const response = await apiClient.post('/reports/upload-report', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch {
      const newReport = {
        _id: `rep-${Date.now()}`,
        title,
        type,
        uploadedAt: new Date().toISOString(),
        fileUrl: URL.createObjectURL(file),
        doctorName: "Uploaded by Patient",
        hospitalName: "Personal Health Records",
        summary: "Attached document uploaded to patient health vault.",
      };
      const local = JSON.parse(localStorage.getItem('meditrack_reports') || '[]');
      local.unshift(newReport);
      localStorage.setItem('meditrack_reports', JSON.stringify(local));
      return { success: true, report: newReport };
    }
  },
};

