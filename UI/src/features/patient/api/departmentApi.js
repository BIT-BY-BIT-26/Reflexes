import { apiClient } from './client';
import { MOCK_DEPARTMENTS } from './mockData';

export function normalizeDepartment(d, hospitalId) {
  if (!d) return null;
  const id = (d._id || d.id || '').toString();
  const rawName = (d.name || '').trim();
  const formattedName = rawName
    ? rawName
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ')
    : 'Clinical Department';

  return {
    ...d,
    _id: id,
    id: id,
    name: formattedName,
    rawName,
    doctorCount: typeof d.doctorCount === 'number' ? d.doctorCount : 0,
    description: d.description || '',
    hospital: (d.hospital?._id || d.hospital || hospitalId || '').toString(),
    isActive: d.isActive !== false,
  };
}

export const departmentApi = {
  // Hits Backend controller: GET /api/departments/hospital/:hospitalId
  async getDepartmentsByHospital(hospitalId) {
    if (!hospitalId) return [];

    try {
      const response = await apiClient.get(`/departments/hospital/${hospitalId}`);
      const list = response.data?.departments;

      // Return ONLY genuine departments present in the database
      if (Array.isArray(list)) {
        return list.map((dept) => normalizeDepartment(dept, hospitalId));
      }

      // Offline fallback: strictly match ONLY departments registered under this hospitalId
      const matched = MOCK_DEPARTMENTS.filter(
        (dept) =>
          dept.hospital === hospitalId || dept.hospital?._id === hospitalId
      );

      return matched.map((dept) => normalizeDepartment(dept, hospitalId));
    } catch (err) {
      console.warn(`Department API offline for hospital ${hospitalId}:`, err.message);

      // Offline fallback: strictly match ONLY departments registered under this hospitalId
      const matched = MOCK_DEPARTMENTS.filter(
        (dept) =>
          dept.hospital === hospitalId || dept.hospital?._id === hospitalId
      );

      return matched.map((dept) => normalizeDepartment(dept, hospitalId));
    }
  },
};
