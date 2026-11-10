import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHospitalStore } from '../store/useHospitalStore';
import {
  Building2,
  Search,
  MapPin,
  Filter,
  Phone,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Navigation,
  Compass,
  AlertCircle,
  LocateFixed,
} from 'lucide-react';
import StarRating from '../components/common/StarRating';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { REGIONAL_PRESETS } from '../utils/geoUtils';

export default function HospitalsPage() {
  const navigate = useNavigate();
  const {
    states,
    cities,
    selectedState,
    selectedCity,
    searchQuery,
    hospitals,
    allHospitals,
    loading,
    init,
    setState,
    setCity,
    setSearch,
    resetFilters,
    isNearbyMode,
    locating,
    userLocation,
    locationError,
    fetchNearbyHospitals,
    clearNearbyMode,
  } = useHospitalStore();

  const [selectedPreset, setSelectedPreset] = useState('My Current GPS');

  useEffect(() => {
    if (hospitals.length === 0) {
      init();
    }
  }, [init, hospitals.length]);

  const hasActiveFilters =
    selectedState !== 'All' || selectedCity !== 'All' || searchQuery.trim() !== '' || isNearbyMode;

  const handleNearbyClick = () => {
    if (isNearbyMode) {
      clearNearbyMode();
    } else {
      fetchNearbyHospitals();
    }
  };

  const handlePresetChange = (presetName) => {
    setSelectedPreset(presetName);
    const found = REGIONAL_PRESETS.find((p) => p.name === presetName);
    if (found) {
      if (found.lat == null) {
        fetchNearbyHospitals(null, 'Current GPS');
      } else {
        fetchNearbyHospitals({ lat: found.lat, lng: found.lng }, found.name);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-accentBlue" />
            <span>Accredited Hospitals & Medical Centers</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse through all partner hospitals or locate healthcare facilities closest to your GPS coordinates.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {isNearbyMode && (
            <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold flex items-center gap-1.5 animate-pulse">
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span>Near Me Mode Active</span>
            </span>
          )}
          <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 font-mono text-xs font-semibold">
            {hospitals.length} Hospital{hospitals.length !== 1 ? 's' : ''} Listed
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-card border border-border space-y-3.5 shadow-lg">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by hospital name, city, state, or address..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Hospitals Near Me Button (from controller $geoNear) */}
          <button
            onClick={handleNearbyClick}
            disabled={locating}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-2 transition-all border shrink-0 ${
              isNearbyMode
                ? 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-400 shadow-lg shadow-cyan-500/25 ring-2 ring-cyan-500/30'
                : 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border-cyan-500/40 hover:border-cyan-400 shadow-md'
            }`}
          >
            <LocateFixed className={`w-4 h-4 text-cyan-400 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? 'Acquiring GPS...' : isNearbyMode ? 'Exit Near Me' : 'Hospitals Near Me'}</span>
          </button>

          {/* State selector */}
          <div className="w-full md:w-52">
            <select
              value={selectedState}
              onChange={(e) => setState(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs font-medium text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All States (Pan-India)' : st}
                </option>
              ))}
            </select>
          </div>

          {/* City selector */}
          <div className="w-full md:w-52">
            <select
              value={selectedCity}
              disabled={cities.length <= 1}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs font-medium text-slate-200 focus:outline-none focus:border-blue-500 disabled:opacity-40 transition-colors"
            >
              {cities.map((ct) => (
                <option key={ct} value={ct}>
                  {ct === 'All' ? 'All Cities' : ct}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters button */}
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono flex items-center justify-center gap-1.5 transition-colors shrink-0"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Nearby Mode Active Telemetry Bar */}
        {isNearbyMode && userLocation && (
          <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-cyan-200">
              <Navigation className="w-4 h-4 text-cyan-400 shrink-0 animate-bounce" />
              <span>
                Sorted by distance from <strong className="text-white">{userLocation.locationName}</strong>
                <span className="text-[11px] font-mono text-cyan-300 ml-1">
                  ({userLocation.lat.toFixed(3)}° N, {userLocation.lng.toFixed(3)}° E)
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400">Simulate Region:</span>
              <select
                value={selectedPreset}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-background border border-cyan-500/40 text-xs font-mono text-cyan-300 focus:outline-none"
              >
                {REGIONAL_PRESETS.map((preset) => (
                  <option key={preset.name} value={preset.name}>
                    {preset.name}
                  </option>
                ))}
              </select>

              <button
                onClick={clearNearbyMode}
                className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[11px]"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Optional Location Warning */}
        {locationError && (
          <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{locationError}</span>
          </div>
        )}

        {/* Quick State Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
          <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider mr-1 shrink-0">
            States:
          </span>
          {states.slice(0, 10).map((st) => {
            const isSelected = selectedState === st && !isNearbyMode;
            return (
              <button
                key={st}
                onClick={() => setState(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono whitespace-nowrap transition-colors border ${
                  isSelected
                    ? 'bg-blue-600 border-blue-500 text-white font-semibold'
                    : 'bg-background hover:bg-slate-800 border-border text-slate-300'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {/* Status Bar */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1.5 border-t border-border/80">
          <span>
            Showing <strong className="text-white">{hospitals.length}</strong> of{' '}
            <strong className="text-white">{allHospitals.length || hospitals.length}</strong> partner hospitals
            {isNearbyMode && <span className="text-cyan-400 ml-1">(Nearest first)</span>}
          </span>
          <span className="text-cyan-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            Live OPD Telemetry
          </span>
        </div>
      </div>

      {/* Hospitals Grid */}
      {loading ? (
        <LoadingSpinner text={locating ? "Acquiring GPS location..." : "Fetching hospitals from database..."} />
      ) : hospitals.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-3">
          <Building2 className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Hospitals Match Filter</h3>
          <p className="text-xs">
            No hospital matches "{searchQuery || selectedState}". Try selecting "All States" or clearing your search.
          </p>
          <button
            onClick={resetFilters}
            className="mt-2 px-4 py-2 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Show All Hospitals</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
          {hospitals.map((hospital) => {
            const id = hospital._id || hospital.id;
            return (
              <div
                key={id}
                className="group bg-card border border-border hover:border-blue-500/40 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between transition-all duration-200 hover:-translate-y-1"
              >
                {/* Hospital Visual Banner */}
                <div className="relative h-44 bg-slate-900 overflow-hidden">
                  <img
                    src={hospital.coverImage || '/assets/hospitals.jpg'}
                    alt={hospital.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = '/assets/hospitals.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-black/30" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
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
                      {hospital.isActive !== false ? 'Open Now' : 'Closed'}
                    </span>

                    <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[10px] font-mono text-cyan-300 border border-cyan-500/30">
                      {hospital.state}
                    </span>
                  </div>

                  {/* Distance Badge */}
                  {hospital.distanceKm !== undefined && (
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-mono text-cyan-300 border border-cyan-500/40 flex items-center gap-1 shadow-lg">
                      <MapPin className="w-3 h-3 text-cyan-400" />
                      <span>{Number(hospital.distanceKm).toFixed(1)} km</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-white group-hover:text-accentBlue transition-colors line-clamp-1">
                        {hospital.name}
                      </h3>
                    </div>

                    <p className="text-xs text-slate-400 flex items-start gap-1.5 line-clamp-2">
                      <MapPin className="w-4 h-4 shrink-0 text-slate-500 mt-0.5" />
                      <span>{hospital.address || `${hospital.city}, ${hospital.state}`}</span>
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        <StarRating rating={Math.round(hospital.averageRating || 4.5)} size="sm" />
                        <span className="text-xs font-mono font-bold text-amber-300">
                          {hospital.averageRating?.toFixed(1) || '4.6'}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          ({hospital.totalReviews || 65})
                        </span>
                      </div>

                      {hospital.distanceKm !== undefined && (
                        <span className="text-[11px] font-mono text-cyan-400 font-semibold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                          {Number(hospital.distanceKm).toFixed(1)} km away
                        </span>
                      )}
                    </div>

                    {hospital.facilities && hospital.facilities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {hospital.facilities.slice(0, 3).map((f, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-background border border-border text-[10px] text-slate-300 font-medium"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-border flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/patient-dashboard/hospitals/${id}`)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors text-center"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => navigate(`/patient-dashboard/hospitals/${id}/departments`)}
                      className="flex-1 py-2 px-3 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 text-center flex items-center justify-center gap-1"
                    >
                      <span>Select Hospital</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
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
