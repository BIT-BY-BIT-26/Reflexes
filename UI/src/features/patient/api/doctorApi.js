import { apiClient } from './client';
import { MOCK_DOCTORS } from './mockData';

export function normalizeDoctor(doc, hospitalId, departmentId) {
  if (!doc) return null;
  const id = (doc._id || doc.id || '').toString();

  // In Backend DoctorController.js:
  // getDoctorsByDepartment: .populate("userId", "name email phone_number")
  const doctorName = doc.userId?.name || doc.name || 'Doctor';
  const email = doc.userId?.email || doc.email || '';
  const phoneNumber = doc.userId?.phone_number || doc.phone_number || '';
  const hospId = (doc.hospital?._id || doc.hospital || hospitalId || '').toString();
  const deptId = (doc.department?._id || doc.department || departmentId || '').toString();
  const hospitalName = doc.hospital?.name || doc.hospitalName || '';
  const departmentName = doc.department?.name || doc.departmentName || '';

  // Extract actual opdSchedule if present
  const schedule = Array.isArray(doc.opdSchedule)
    ? doc.opdSchedule.map((s) => ({
        day: s.day || '',
        from: s.from || '',
        to: s.to || '',
        isAvailable: s.isAvailable !== false,
      }))
    : [];

  return {
    ...doc,
    _id: id,
    id: id,
    name: doctorName,
    email,
    phone_number: phoneNumber,
    position: doc.position || '',
    experience: typeof doc.experience === 'number' ? doc.experience : 0,
    specialisations: Array.isArray(doc.specialisations) ? doc.specialisations : [],
    profile_photo: doc.profile_photo || '/assets/doctor.png',
    hospital: hospId,
    hospitalName,
    department: deptId,
    departmentName,
    opdSchedule: schedule,
    consultationFee: doc.consultationFee || 0,
    languages: Array.isArray(doc.languages) ? doc.languages : [],
    isActive: doc.isActive !== false,
    opdStarted: Boolean(doc.opdStarted),
  };
}

export const doctorApi = {
  // Hits Backend: GET /api/doctors/hospital/:hospitalId/department/:departmentId
  async getDoctorsByDepartment(hospitalId, departmentId) {
    if (!hospitalId || !departmentId) return [];

    try {
      const response = await apiClient.get(
        `/doctors/hospital/${hospitalId}/department/${departmentId}`
      );
      const list = response.data?.doctors;

      // Return ONLY real doctors returned from the backend
      if (Array.isArray(list)) {
        return list.map((doc) => normalizeDoctor(doc, hospitalId, departmentId));
      }

      // Offline fallback: strictly match ONLY doctors registered under this hospital AND department
      const matched = MOCK_DOCTORS.filter((doc) => {
        const hId = (doc.hospital?._id || doc.hospital || '').toString();
        const dId = (doc.department?._id || doc.department || '').toString();
        return hId === hospitalId.toString() && dId === departmentId.toString();
      });

      return matched.map((doc) => normalizeDoctor(doc, hospitalId, departmentId));
    } catch (err) {
      console.warn(
        `Doctor API offline for hospital ${hospitalId}, dept ${departmentId}:`,
        err.message
      );

      // Offline fallback: strictly match ONLY doctors registered under this hospital AND department
      const matched = MOCK_DOCTORS.filter((doc) => {
        const hId = (doc.hospital?._id || doc.hospital || '').toString();
        const dId = (doc.department?._id || doc.department || '').toString();
        return hId === hospitalId.toString() && dId === departmentId.toString();
      });

      return matched.map((doc) => normalizeDoctor(doc, hospitalId, departmentId));
    }
  },

  async getAllDoctors() {
    return MOCK_DOCTORS.map((d) => normalizeDoctor(d));
  },
};
