import { apiClient } from './client';
import { MOCK_PHARMACIES, MOCK_MEDICINES } from './mockData';

export const pharmacyApi = {
  async getNearbyPharmacies(lat = 28.5355, lng = 77.2845, search = '') {
    try {
      const query = new URLSearchParams({ lat, lng });
      if (search) query.append('search', search);
      const response = await apiClient.get(`/pharmacy/nearby?${query.toString()}`);
      return response.data?.data || MOCK_PHARMACIES;
    } catch {
      let filtered = [...MOCK_PHARMACIES];
      if (search) {
        filtered = filtered.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
      }
      return filtered;
    }
  },

  async getPharmacyMedicines(pharmacyId, search = '') {
    try {
      const query = search ? `?search=${encodeURIComponent(search)}` : '';
      const response = await apiClient.get(`/pharmacy/${pharmacyId}/medicines${query}`);
      return response.data?.medicines || MOCK_MEDICINES;
    } catch {
      let filtered = [...MOCK_MEDICINES];
      if (search) {
        filtered = filtered.filter(
          (m) =>
            m.name.toLowerCase().includes(search.toLowerCase()) ||
            m.genericName.toLowerCase().includes(search.toLowerCase())
        );
      }
      return filtered;
    }
  },
};

