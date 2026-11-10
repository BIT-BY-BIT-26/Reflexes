import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorApi } from '../api/doctorApi';
import { hospitalApi } from '../api/hospitalApi';
import { departmentApi } from '../api/departmentApi';
import { getDepartmentIcon } from '../utils/deptIcons';
import {
  User,
  Calendar,
  Clock,
  Award,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Building2,
  Stethoscope,
  Phone,
  Mail,
  IndianRupee,
  Search,
  X,
  Languages,
} from 'lucide-react';
import BookAppointmentModal from '../components/appointment/BookAppointmentModal';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function DoctorsPage() {
  const { hospitalId, deptId } = useParams();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [hospital, setHospital] = useState(null);
  const [department, setDepartment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [list, hosp, depts] = await Promise.all([
          doctorApi.getDoctorsByDepartment(hospitalId, deptId),
          hospitalApi.getHospitalProfile(hospitalId),
          departmentApi.getDepartmentsByHospital(hospitalId),
        ]);
        setDoctors(list || []);
        setHospital(hosp);
        const currentDept = (depts || []).find(
          (d) => (d._id || d.id || '').toString() === (deptId || '').toString()
        );
        setDepartment(currentDept);
      } catch (e) {
        console.error('Error loading doctors data:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [hospitalId, deptId]);

  if (loading) return <LoadingSpinner text="Loading verified physicians and OPD schedules..." />;

  const filteredDoctors = doctors.filter((doc) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const nameMatch = doc.name?.toLowerCase().includes(q);
    const posMatch = doc.position?.toLowerCase().includes(q);
    const specMatch = doc.specialisations?.some((s) => s.toLowerCase().includes(q));
    return nameMatch || posMatch || specMatch;
  });

  const departmentName =
    department?.name ||
    doctors[0]?.departmentName ||
    'Clinical Department';

  return (
    <div className="space-y-6">
      {/* Back button navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/patient-dashboard/hospitals/${hospitalId}/departments`)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-accentBlue hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Clinical Departments</span>
        </button>

        <button
          onClick={() => navigate(`/patient-dashboard/hospitals/${hospitalId}`)}
          className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          Hospital Profile
        </button>
      </div>

      {/* Header Banner: Hospital + Department Context */}
      <div className="p-5 rounded-2xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-border p-2 overflow-hidden shrink-0 flex items-center justify-center text-cyan-400">
            {getDepartmentIcon(departmentName, 'w-8 h-8')}
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <Building2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>{hospital?.name || 'Hospital Center'}</span>
              <span className="text-slate-600">•</span>
              <span className="text-cyan-300 font-bold">{departmentName}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight mt-0.5">
              Available Specialist Physicians
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {doctors.length > 0
                ? 'Browse certified specialists, check live OPD availability timings, and reserve a digital appointment token.'
                : 'No doctors are currently registered under this clinical department in the database.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-background border border-border text-right text-xs">
            <span className="text-[10px] font-mono uppercase text-slate-500 block">Registered Doctors</span>
            <span className="text-base font-display font-bold text-white">
              {doctors.length}{' '}
              <span className="text-xs font-normal text-slate-400">Physicians</span>
            </span>
          </div>
        </div>
      </div>

      {/* Doctor Search Bar if multiple doctors */}
      {doctors.length > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor by name, qualification, or specialty..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-card border border-border focus:border-accentBlue focus:outline-none text-xs text-white placeholder-slate-500 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <span className="text-xs font-mono text-slate-400 self-end sm:self-auto">
            Showing <strong className="text-cyan-400">{filteredDoctors.length}</strong> of{' '}
            {doctors.length} doctors
          </span>
        </div>
      )}

      {/* Doctors List Grid */}
      {doctors.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-3">
          <User className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Doctors Registered in this Department</h3>
          <p className="text-xs max-w-md mx-auto">
            There are currently no verified medical practitioners registered under {departmentName} in this hospital.
          </p>
          <button
            onClick={() => navigate(`/patient-dashboard/hospitals/${hospitalId}/departments`)}
            className="px-4 py-2 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-semibold inline-flex items-center gap-2 mt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Select Another Department</span>
          </button>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-3">
          <User className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Doctors Match "{searchQuery}"</h3>
          <p className="text-xs">Try clearing your search query to see all registered doctors.</p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-4 py-2 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-semibold inline-flex items-center gap-2 mt-2"
          >
            <span>Clear Filter</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredDoctors.map((doctor) => {
            const docId = doctor._id || doctor.id;
            return (
              <div
                key={docId}
                className="bg-card border border-border hover:border-blue-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between transition-all duration-200 hover:-translate-y-1"
              >
                <div className="space-y-4">
                  {/* Doctor Profile Header */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-border overflow-hidden shrink-0 shadow-md p-0.5">
                      <img
                        src={doctor.profile_photo || '/assets/doctor.png'}
                        alt={doctor.name}
                        className="w-full h-full object-cover rounded-xl"
                        onError={(e) => {
                          e.target.src = '/assets/doctor.png';
                        }}
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {doctor.experience > 0 && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                            <Award className="w-2.5 h-2.5 text-blue-400" />
                            <span>{doctor.experience} Yrs Exp</span>
                          </span>
                        )}

                        {doctor.opdStarted && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>OPD Live</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-base text-white mt-1 leading-snug">
                        {doctor.name}
                      </h3>
                      {doctor.position && (
                        <p className="text-xs text-accentBlue font-medium line-clamp-1">
                          {doctor.position}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Consultation Details Pill Bar */}
                  {(doctor.consultationFee > 0 || (doctor.languages && doctor.languages.length > 0)) && (
                    <div className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-background border border-border">
                      {doctor.consultationFee > 0 ? (
                        <div className="flex items-center gap-1 text-slate-300 font-mono">
                          <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{doctor.consultationFee}</span>
                          <span className="text-[10px] text-slate-500">/ OPD</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Hospital OPD</span>
                      )}

                      {doctor.languages && doctor.languages.length > 0 && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Languages className="w-3 h-3 text-cyan-400" />
                          <span>{doctor.languages.slice(0, 2).join(', ')}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Specialisations */}
                  {doctor.specialisations && doctor.specialisations.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold block">
                        Clinical Focus Areas
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {doctor.specialisations.map((spec, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-background border border-border text-[11px] text-slate-300"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Weekly OPD Timings Box */}
                  <div className="p-3 rounded-xl bg-background border border-border space-y-1.5 text-xs">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-semibold flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-400" />
                        Weekly OPD Timings
                      </span>
                      {doctor.opdSchedule && doctor.opdSchedule.length > 0 && (
                        <span className="text-[10px] text-emerald-400 font-mono">Verified Roster</span>
                      )}
                    </span>

                    <div className="space-y-1 text-[11px] pt-1">
                      {doctor.opdSchedule && doctor.opdSchedule.length > 0 ? (
                        doctor.opdSchedule.map((sched, idx) => (
                          <div key={idx} className="flex items-center justify-between text-slate-300">
                            <span className="font-medium text-slate-400">{sched.day}</span>
                            <span className="font-mono text-cyan-300">
                              {sched.from} - {sched.to}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-[11px] text-slate-500 italic py-0.5">
                          OPD timings roster not updated yet.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Book Action */}
                <div className="pt-4 mt-4 border-t border-border">
                  <button
                    onClick={() => {
                      setSelectedDoctor(doctor);
                      setBookingModalOpen(true);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold tracking-wide shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book Appointment Token</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      {selectedDoctor && (
        <BookAppointmentModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          doctor={selectedDoctor}
          hospitalId={hospitalId}
          onBookingSuccess={() => {
            navigate('/patient-dashboard/appointments');
          }}
        />
      )}
    </div>
  );
}
