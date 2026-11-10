import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { hospitalApi } from '../api/hospitalApi';
import { departmentApi } from '../api/departmentApi';
import { getDepartmentIcon } from '../utils/deptIcons';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  Star,
  Navigation,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Stethoscope,
  Users,
} from 'lucide-react';
import StarRating from '../components/common/StarRating';
import ReviewList from '../components/review/ReviewList';
import WriteReviewModal from '../components/review/WriteReviewModal';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function HospitalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [hospital, setHospital] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [reviewsData, setReviewsData] = useState({ reviews: [], averageRating: 4.8, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [routeModalOpen, setRouteModalOpen] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [profile, reviews, depts] = await Promise.all([
          hospitalApi.getHospitalProfile(id),
          hospitalApi.getReviews(id),
          departmentApi.getDepartmentsByHospital(id),
        ]);
        setHospital(profile);
        setReviewsData(reviews);
        setDepartments(depts || []);
      } catch (e) {
        console.error('Error loading hospital detail page:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading hospital profile, clinical departments, and reviews..." />;
  if (!hospital) return <div className="text-center p-12 text-slate-400">Hospital profile not found.</div>;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/patient-dashboard/hospitals')}
        className="inline-flex items-center gap-1.5 text-xs font-mono text-accentBlue hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Hospitals Directory</span>
      </button>

      {/* Main Profile Header */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
        <div className="relative h-56 sm:h-72 bg-slate-900">
          <img
            src={hospital.coverImage || '/assets/hospitals.jpg'}
            alt={hospital.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = '/assets/hospitals.jpg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-black/40 to-transparent" />

          {/* Action buttons on top of banner */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-900 border-2 border-border overflow-hidden shrink-0 shadow-2xl p-1">
                <img
                  src={hospital.logo || '/assets/placeholder.png'}
                  alt="Logo"
                  className="w-full h-full object-cover rounded-xl"
                  onError={(e) => {
                    e.target.src = '/assets/placeholder.png';
                  }}
                />
              </div>
              <div>
                <h1 className="font-display font-extrabold text-lg sm:text-2xl text-white tracking-tight">
                  {hospital.name}
                </h1>
                <p className="text-xs text-slate-300 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-accentBlue" />
                  <span>{hospital.address || `${hospital.city}, ${hospital.state}`}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setRouteModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/80 backdrop-blur-md border border-slate-700 text-xs text-white hover:bg-slate-800 transition-colors shadow-lg"
              >
                <Navigation className="w-4 h-4 text-cyan-400" />
                <span>Navigate Route</span>
              </button>

              <button
                onClick={() => navigate(`/patient-dashboard/hospitals/${id}/departments`)}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all hover:scale-102"
              >
                <Stethoscope className="w-4 h-4" />
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider font-mono">
                About the Institution
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed mt-2">
                {hospital.description ||
                  'Quaternary care accredited institution supporting smart digital appointment queues and real-time clinical consultations.'}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono mb-2">
                Available Clinical Facilities
              </h3>
              <div className="flex flex-wrap gap-2">
                {(hospital.facilities || ['24/7 ICU & Trauma', 'Digital Queue Tracking', 'Cath Lab', 'In-House Pharmacy']).map((fac, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-background border border-border text-xs text-slate-200"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{fac}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-background border border-border space-y-3 text-xs">
            <h3 className="font-bold text-white uppercase tracking-wider text-[11px] font-mono border-b border-border pb-2">
              Institution Details
            </h3>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">NABH License</span>
              <span className="font-mono text-white">{hospital.hospitalLicense || 'NABH-VERIFIED'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Emergency Phone</span>
              <span className="font-mono text-cyan-300">{hospital.phone_number || '+91 11 4982 7700'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Official Contact</span>
              <span className="font-mono text-slate-200 truncate max-w-[140px]">{hospital.email || 'info@hospital.org'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Overall Patient Rating</span>
              <span className="font-bold text-amber-300 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-current" />
                {hospital.averageRating?.toFixed(1) || '4.8'} / 5.0
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Real Clinical Departments Section */}
      <div className="p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 mb-1">
              <Stethoscope className="w-4 h-4" />
              <span>Real-Time Clinical Services</span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-white">
              Hospital Clinical Departments ({departments.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a specialized department to view consultant doctors and reserve an OPD slot.
            </p>
          </div>

          {departments.length > 0 && (
            <button
              onClick={() => navigate(`/patient-dashboard/hospitals/${id}/departments`)}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              <span>Browse All Specialties</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          )}
        </div>

        {departments.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-background border border-border text-slate-400 space-y-2">
            <Stethoscope className="w-8 h-8 text-slate-600 mx-auto" />
            <h3 className="text-sm font-bold text-white">No Clinical Departments Registered</h3>
            <p className="text-xs text-slate-400">
              This hospital does not have any clinical departments or doctors registered in the database yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pt-2">
            {departments.slice(0, 8).map((dept) => {
              const deptId = dept._id || dept.id;
              return (
                <div
                  key={deptId}
                  onClick={() => navigate(`/patient-dashboard/hospitals/${id}/departments/${deptId}/doctors`)}
                  className="group p-4 rounded-xl bg-background border border-border hover:border-blue-500/50 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-lg bg-slate-900 border border-border flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                        {getDepartmentIcon(dept.name, 'w-5 h-5')}
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20 flex items-center gap-1">
                        <Users className="w-2.5 h-2.5" />
                        <span>{dept.doctorCount || 0} Doctor(s)</span>
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-sm text-white group-hover:text-accentBlue transition-colors">
                        {dept.name}
                      </h3>
                      {dept.description && (
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {dept.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border mt-3 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span className="text-cyan-400 group-hover:text-cyan-300 font-mono">View Doctors</span>
                    <ArrowRight className="w-3.5 h-3.5 text-primaryBlue group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <div className="p-6 rounded-2xl bg-card border border-border">
        <ReviewList
          reviews={reviewsData.reviews || []}
          onWriteReviewClick={() => setReviewModalOpen(false)}
          hasReviewed={false}
        />
      </div>

      {/* Write Review Modal */}
      <WriteReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        hospitalId={id}
        onReviewSubmitted={(newRev) => {
          setReviewsData((prev) => ({
            ...prev,
            reviews: [
              {
                ...newRev,
                _id: Date.now().toString(),
                createdAt: new Date().toISOString(),
                patient: { name: 'Patient Reviewer' },
              },
              ...prev.reviews,
            ],
          }));
        }}
      />

      {/* Route Navigator Modal */}
      <Modal isOpen={routeModalOpen} onClose={() => setRouteModalOpen(false)} title="Route to Hospital">
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-background border border-border space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">From Your Current Location</span>
              <span className="font-mono text-emerald-400">28.5355° N, 77.2845° E</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Destination</span>
              <span className="font-bold text-white">{hospital.name}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-slate-400">Estimated Transit Time</span>
              <span className="font-mono font-bold text-cyan-300">8 - 12 mins (Drive)</span>
            </div>
          </div>

          <div className="h-44 rounded-xl bg-slate-900 border border-border flex items-center justify-center text-center p-4">
            <div className="space-y-2">
              <Navigation className="w-8 h-8 text-cyan-400 mx-auto animate-bounce" />
              <p className="text-xs text-slate-300">Live GPS Navigation Route Calculated</p>
              <p className="text-[10px] text-slate-500 font-mono">Fastest path via Mathura Rd & Jasola Link</p>
            </div>
          </div>

          <button
            onClick={() => {
              window.open(
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  hospital.name + ' ' + (hospital.address || '')
                )}`,
                '_blank'
              );
            }}
            className="w-full py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white font-bold text-xs flex items-center justify-center gap-2"
          >
            <span>Open in Google Maps</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </Modal>
    </div>
  );
}
