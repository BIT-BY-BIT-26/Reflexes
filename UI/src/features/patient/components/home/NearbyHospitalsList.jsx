import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight, Phone, LocateFixed, Navigation } from 'lucide-react';
import StarRating from '../common/StarRating';
import { useHospitalStore } from '../../store/useHospitalStore';

export default function NearbyHospitalsList({ hospitals = [] }) {
  const navigate = useNavigate();
  const { fetchNearbyHospitals, isNearbyMode, locating, userLocation } = useHospitalStore();

  const handleLocateClick = () => {
    fetchNearbyHospitals();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-display font-bold text-white tracking-tight">
              Nearby Hospitals
            </h2>
            {isNearbyMode && userLocation && (
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono font-semibold">
                Near {userLocation.locationName}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Certified partner healthcare facilities with live OPD telemetry sorted by proximity
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Quick Locate GPS Button */}
          <button
            onClick={handleLocateClick}
            disabled={locating}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors border ${
              isNearbyMode
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-card hover:bg-slate-800 text-slate-300 border-border hover:border-cyan-500/30'
            }`}
            title="Update distance using GPS"
          >
            <LocateFixed className={`w-3.5 h-3.5 text-cyan-400 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? 'Locating...' : isNearbyMode ? 'GPS Active' : 'Locate Me'}</span>
          </button>

          <button
            onClick={() => navigate('/patient-dashboard/hospitals')}
            className="flex items-center gap-1 text-xs font-semibold text-primaryBlue hover:text-accentBlue transition-colors font-mono px-2 py-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {hospitals.length === 0 ? (
        <div className="p-8 text-center rounded-xl bg-card border border-border text-slate-400 space-y-2">
          <MapPin className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-xs">No partner hospitals detected near your current coordinates.</p>
          <button
            onClick={() => navigate('/patient-dashboard/hospitals')}
            className="text-xs font-semibold text-accentBlue hover:underline"
          >
            Browse all hospitals directory
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {hospitals.slice(0, 8).map((hospital) => {
            const id = hospital._id || hospital.id;
            return (
              <div
                key={id}
                onClick={() => navigate(`/patient-dashboard/hospitals/${id}`)}
                className="group bg-card border border-border hover:border-blue-500/40 rounded-xl overflow-hidden shadow-lg transition-all duration-200 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                {/* Cover Image banner */}
                <div className="relative h-40 bg-slate-900 overflow-hidden">
                  <img
                    src={hospital.coverImage || '/assets/hospitals.jpg'}
                    alt={hospital.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = '/assets/hospitals.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-black/30" />

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider backdrop-blur-md border ${
                        hospital.isActive !== false
                          ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900/80 border-slate-700 text-slate-400'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          hospital.isActive !== false ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                        }`}
                      />
                      {hospital.isActive !== false ? 'Available Now' : 'Closed'}
                    </span>
                  </div>

                  {hospital.distanceKm !== undefined && (
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-mono text-cyan-300 border border-cyan-500/40 flex items-center gap-1 shadow-md">
                      <MapPin className="w-3 h-3 text-cyan-400" />
                      <span>{Number(hospital.distanceKm).toFixed(1)} km</span>
                    </div>
                  )}
                </div>

                {/* Details Content */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-sm text-white group-hover:text-accentBlue transition-colors line-clamp-1">
                      {hospital.name}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-1 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                      <span>{hospital.city}, {hospital.state}</span>
                    </p>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1.5">
                        <StarRating rating={Math.round(hospital.averageRating || 4.5)} size="sm" />
                        <span className="text-xs font-mono font-semibold text-amber-300">
                          {hospital.averageRating?.toFixed(1) || '4.8'}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          ({hospital.totalReviews || 64})
                        </span>
                      </div>

                      {hospital.distanceKm !== undefined && (
                        <span className="text-[11px] font-mono font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                          {Number(hospital.distanceKm).toFixed(1)} km
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                      <Phone className="w-3.5 h-3.5 text-blue-400" />
                      <span>{hospital.phone_number || '+91 11 4982 7700'}</span>
                    </div>

                    <span className="text-accentBlue font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
