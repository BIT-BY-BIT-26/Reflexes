import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pharmacyApi } from '../api/pharmacyApi';
import { Pill, Search, MapPin, Clock, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function PharmacyPage() {
  const navigate = useNavigate();
  const [pharmacies, setPharmacies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPharmacies() {
      setLoading(true);
      try {
        const list = await pharmacyApi.getNearbyPharmacies(28.5355, 77.2845, search);
        setPharmacies(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchPharmacies();
  }, [search]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          <Pill className="w-6 h-6 text-emerald-400" />
          <span>Nearby Certified Pharmacies & Dispensaries</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Order genuine medicines, check live inventory availability, and view batch expiry.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by pharmacy name or locality..."
          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-card border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* List */}
      {loading ? (
        <LoadingSpinner text="Searching licensed pharmacies..." />
      ) : pharmacies.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400">
          <Pill className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <h3 className="text-base font-bold text-white">No Pharmacies Found</h3>
          <p className="text-xs mt-1">Try another search term or location.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {pharmacies.map((pharmacy) => {
            const id = pharmacy._id || pharmacy.id;
            return (
              <div
                key={id}
                onClick={() => navigate(`/patient-dashboard/pharmacy/${id}`)}
                className="group bg-card border border-border hover:border-emerald-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-1"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                      <Pill className="w-5 h-5" />
                    </div>
                    {pharmacy.distanceKm !== undefined && (
                      <span className="text-[11px] font-mono text-cyan-300 px-2 py-0.5 rounded bg-background border border-border flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-cyan-400" />
                        <span>{pharmacy.distanceKm} km</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-base text-white group-hover:text-emerald-400 transition-colors">
                      {pharmacy.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 flex items-start gap-1 line-clamp-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{pharmacy.address}</span>
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-border text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-[11px] font-mono">{pharmacy.operatingHours || '24x7 Open'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="text-[11px] font-mono">{pharmacy.phone_number || '+91 11 4102 3311'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-emerald-400">
                  <span>Browse Medicines ({pharmacy.medicinesCount || '400+'})</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
