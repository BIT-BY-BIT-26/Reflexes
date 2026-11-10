import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pharmacyApi } from '../api/pharmacyApi';
import { Pill, Search, ArrowLeft, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function PharmacyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const list = await pharmacyApi.getPharmacyMedicines(id, search);
        setMedicines(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, search]);

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/patient-dashboard/pharmacy')}
        className="inline-flex items-center gap-1.5 text-xs font-mono text-accentBlue hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Pharmacies</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <Pill className="w-6 h-6 text-emerald-400" />
            <span>Pharmacy In-Stock Medicines Catalog</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time batch inventory verified by licensed dispensing pharmacists.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine / salt..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-card border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Checking live pharmacy medicine inventory..." />
      ) : medicines.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400">
          <Pill className="w-10 h-10 text-slate-600 mx-auto mb-2" />
          <h3 className="text-base font-bold text-white">No Medicines Found</h3>
          <p className="text-xs mt-1">Try another brand or generic formulation.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {medicines.map((med) => {
            const medId = med._id || med.id;
            return (
              <div
                key={medId}
                className="bg-card border border-border rounded-2xl p-5 shadow-lg flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold uppercase">
                      {med.category || 'General'}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-400">
                      ₹{med.price?.toFixed(2) || '45.00'}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-sm text-white">
                    {med.name}
                  </h3>
                  <p className="text-[11px] font-mono text-cyan-300 line-clamp-1">
                    {med.genericName}
                  </p>

                  <p className="text-xs text-slate-400">
                    <span className="font-medium text-slate-300">Manufacturer: </span>
                    {med.manufacturer || 'Certified Pharma'}
                  </p>

                  {med.dosage && (
                    <div className="p-2.5 rounded-lg bg-background border border-border text-xs text-slate-300">
                      <span className="text-[10px] font-mono text-slate-400 uppercase block mb-0.5 font-semibold">Standard Dosage</span>
                      <span>{med.dosage}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>In Stock ({med.stockQuantity || 25})</span>
                  </span>

                  <span className="text-[10px] text-slate-400">
                    {med.prescriptionRequired ? 'Rx Required' : 'Over the Counter'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
