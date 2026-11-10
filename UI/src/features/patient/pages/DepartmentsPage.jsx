import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { departmentApi } from '../api/departmentApi';
import { hospitalApi } from '../api/hospitalApi';
import { getDepartmentIcon } from '../utils/deptIcons';
import {
  Building2,
  ArrowRight,
  ArrowLeft,
  Search,
  Users,
  ShieldCheck,
  Phone,
  MapPin,
  Stethoscope,
  X,
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function DepartmentsPage() {
  const { hospitalId } = useParams();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [depts, hosp] = await Promise.all([
          departmentApi.getDepartmentsByHospital(hospitalId),
          hospitalApi.getHospitalProfile(hospitalId),
        ]);
        setDepartments(depts || []);
        setHospital(hosp);
      } catch (e) {
        console.error('Error fetching clinical departments:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [hospitalId]);

  if (loading) return <LoadingSpinner text="Fetching clinical departments and specialties..." />;

  const filteredDepartments = departments.filter((dept) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const nameMatch = dept.name?.toLowerCase().includes(query);
    const descMatch = dept.description?.toLowerCase().includes(query);
    return nameMatch || descMatch;
  });

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/patient-dashboard/hospitals/${hospitalId}`)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-accentBlue hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Hospital Profile</span>
        </button>

        <button
          onClick={() => navigate('/patient-dashboard/hospitals')}
          className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          All Hospitals Directory
        </button>
      </div>

      {/* Hospital Identity Header Card */}
      <div className="p-5 rounded-2xl bg-card border border-border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-start gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-border p-1 overflow-hidden shrink-0">
            <img
              src={hospital?.logo || '/assets/placeholder.png'}
              alt={hospital?.name || 'Hospital'}
              className="w-full h-full object-cover rounded-xl"
              onError={(e) => {
                e.target.src = '/assets/placeholder.png';
              }}
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400">
              <Building2 className="w-3.5 h-3.5" />
              <span>{hospital?.name || 'Hospital Center'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight mt-0.5">
              Select Clinical Department
            </h1>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-slate-500" />
                {hospital?.city || 'Regional Center'}, {hospital?.state || 'India'}
              </span>
              {hospital?.phone_number && (
                <span className="hidden sm:inline text-slate-500">
                  • Helpline: <strong className="text-slate-300 font-mono">{hospital.phone_number}</strong>
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-background border border-border text-right text-xs">
            <span className="text-[10px] font-mono uppercase text-slate-500 block">Available Specialties</span>
            <span className="text-base font-display font-bold text-white">
              {departments.length}{' '}
              <span className="text-xs font-normal text-slate-400">Departments</span>
            </span>
          </div>
        </div>
      </div>

      {/* Department Content */}
      {departments.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-3">
          <Stethoscope className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Clinical Departments Registered</h3>
          <p className="text-xs max-w-md mx-auto">
            This hospital has not registered any clinical departments or medical specialists in the database yet.
          </p>
          <button
            onClick={() => navigate('/patient-dashboard/hospitals')}
            className="px-4 py-2 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-semibold inline-flex items-center gap-2 mt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Choose Another Hospital</span>
          </button>
        </div>
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search specialty (e.g. Cardiology, Orthopedics, ENT)..."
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
              Showing <strong className="text-cyan-400">{filteredDepartments.length}</strong> of{' '}
              {departments.length} clinical divisions
            </span>
          </div>

          {/* Department Cards Grid */}
          {filteredDepartments.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-2">
              <Stethoscope className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Matching Department Found</h3>
              <p className="text-xs">No clinical department matches "{searchQuery}". Clear your search query.</p>
              <button
                onClick={() => setSearchQuery('')}
                className="px-3 py-1.5 rounded-lg bg-primaryBlue text-white text-xs font-semibold mt-2"
              >
                Clear Search Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDepartments.map((dept) => {
                const deptId = dept._id || dept.id;
                return (
                  <div
                    key={deptId}
                    onClick={() => navigate(`/patient-dashboard/hospitals/${hospitalId}/departments/${deptId}/doctors`)}
                    className="group p-5 rounded-2xl bg-card border border-border hover:border-blue-500/50 cursor-pointer shadow-lg transition-all duration-200 hover:-translate-y-1 flex flex-col justify-between"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-border flex items-center justify-center text-cyan-400 group-hover:scale-110 group-hover:border-cyan-500/40 transition-all shadow-md">
                          {getDepartmentIcon(dept.name, 'w-6 h-6')}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono bg-blue-500/10 text-blue-300 border border-blue-500/25">
                          <Users className="w-3 h-3 text-cyan-400" />
                          <span>{dept.doctorCount || 0} Doctor(s)</span>
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display font-bold text-base text-white group-hover:text-accentBlue transition-colors">
                          {dept.name}
                        </h3>
                        {dept.description && (
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed line-clamp-2">
                            {dept.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border mt-4 flex items-center justify-between text-xs text-slate-400 font-medium">
                      <span className="font-mono text-cyan-400 group-hover:text-cyan-300">
                        View Doctors
                      </span>
                      <ArrowRight className="w-4 h-4 text-primaryBlue group-hover:translate-x-1.5 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
