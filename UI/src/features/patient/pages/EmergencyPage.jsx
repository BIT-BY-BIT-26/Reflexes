import React, { useEffect, useState } from 'react';
import { useEmergencyStore } from '../store/useEmergencyStore';
import { useHospitalStore } from '../store/useHospitalStore';
import { useToastStore } from '../store/useToastStore';
import {
  Truck,
  Phone,
  AlertTriangle,
  MapPin,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const EMERGENCY_STEPS = [
  { key: "REQUESTED", label: "Request Sent to Hospital" },
  { key: "ACKNOWLEDGED", label: "Emergency Desk Acknowledged" },
  { key: "AMBULANCE_ASSIGNED", label: "Ambulance Vehicle Allocated" },
  { key: "ON_THE_WAY", label: "Ambulance En Route (ETA ~8m)" },
  { key: "ARRIVED", label: "Ambulance Arrived at Scene" },
  { key: "PATIENT_PICKED", label: "Patient Onboard & Stabilized" },
  { key: "COMPLETED", label: "Admitted to Trauma Unit" },
];

export default function EmergencyPage() {
  const { emergency, hasActive, loading, loadActive, sendEmergency, cancelEmergency, updateStatus } = useEmergencyStore();
  const { hospitals, init } = useHospitalStore();
  const { addToast } = useToastStore();

  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  const [reason, setReason] = useState('Severe Chest Tightness / Cardiac');
  const [message, setMessage] = useState('');
  const [coords, setCoords] = useState({ lat: 28.5355, lng: 77.2845 });
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    loadActive();
    init();

    // Try to get actual browser GPS
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          // fallback location (New Delhi)
        }
      );
    }
  }, [loadActive, init]);

  useEffect(() => {
    if (hospitals.length > 0 && !selectedHospitalId) {
      setSelectedHospitalId(hospitals[0]._id || hospitals[0].id);
    }
  }, [hospitals, selectedHospitalId]);

  const handleDispatch = async (e) => {
    e.preventDefault();
    setRequesting(true);

    const success = await sendEmergency({
      hospitalId: selectedHospitalId || hospitals[0]?._id,
      latitude: coords.lat,
      longitude: coords.lng,
      reason,
      message,
    });

    setRequesting(false);
    if (success) {
      addToast('Emergency SOS dispatched! Ambulance dispatch center notified.', 'success');
    } else {
      addToast('Emergency dispatch failed. Please dial 108 / 112 directly.', 'error');
    }
  };

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel this emergency ambulance request?')) {
      const ok = await cancelEmergency();
      if (ok) addToast('Emergency ambulance request cancelled.', 'info');
    }
  };

  const currentStatusIndex = EMERGENCY_STEPS.findIndex((s) => s.key === emergency?.status);

  return (
    <div className="space-y-6 w-full">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-rose-500" />
            <span>24/7 Emergency Ambulance Dispatch</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Rapid trauma, cardiac, and critical care ambulance allocation with GPS telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="tel:108"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg shadow-rose-600/30 transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>Call 108 / 112</span>
          </a>
        </div>
      </div>

      {/* Active Request Tracker or Dispatch Form */}
      {hasActive && emergency ? (
        <div className="space-y-6">
          <div className="rounded-3xl bg-card border-2 border-rose-500/50 p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
              <div className="space-y-1">
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold uppercase tracking-wider">
                  Active Emergency SOS
                </span>
                <h2 className="text-xl font-display font-bold text-white mt-2">
                  {emergency.hospital?.name || 'Apex Emergency Trauma Center'}
                </h2>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <span>GPS: {coords.lat.toFixed(4)}° N, {coords.lng.toFixed(4)}° E</span>
                </p>
              </div>

              <div className="text-left sm:text-right space-y-1">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Emergency ID</div>
                <div className="text-base font-mono font-bold text-rose-300">
                  {emergency._id || emergency.id}
                </div>
              </div>
            </div>

            {/* Stepper Timeline */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono font-semibold text-slate-300 uppercase tracking-wider">
                Ambulance Dispatch Telemetry
              </h3>

              <div className="space-y-3 pt-2">
                {EMERGENCY_STEPS.map((step, idx) => {
                  const isDone = currentStatusIndex >= idx;
                  const isCurrent = currentStatusIndex === idx;

                  return (
                    <div key={step.key} className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-all ${
                          isDone
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                            : 'bg-background border border-border text-slate-500'
                        }`}
                      >
                        {isDone ? '✓' : idx + 1}
                      </div>
                      <div className="flex-1 flex items-center justify-between text-xs">
                        <span className={`font-medium ${isCurrent ? 'text-white font-bold' : isDone ? 'text-slate-300' : 'text-slate-500'}`}>
                          {step.label}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider animate-pulse">
                            Active Step
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reason details */}
            <div className="p-4 rounded-xl bg-background border border-border text-xs space-y-1">
              <div className="text-slate-400">
                <span className="font-semibold text-slate-300">Reported Condition:</span> {emergency.reason}
              </div>
              {emergency.message && (
                <div className="text-slate-400">
                  <span className="font-semibold text-slate-300">Notes:</span> {emergency.message}
                </div>
              )}
            </div>

            {/* Cancel Action */}
            <div className="pt-2 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">
                Assigned Vehicle: DL-01-AMB-4419 (Advanced Life Support)
              </span>

              <button
                onClick={handleCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-500/40 text-xs font-bold transition-all"
              >
                Cancel Request
              </button>
            </div>
          </div>

          {/* Interactive Simulation Controls */}
          <div className="p-5 rounded-2xl bg-card border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Ambulance Status Telemetry Simulator
              </h3>
              <span className="text-[10px] font-mono text-slate-500">Demo Live Stepper</span>
            </div>

            <p className="text-xs text-slate-400">
              Advance the ambulance status to simulate driver dispatch and arrival at the scene.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {EMERGENCY_STEPS.map((step) => (
                <button
                  key={step.key}
                  onClick={() => updateStatus(step.key)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-all ${
                    emergency.status === step.key
                      ? 'bg-rose-600 text-white shadow-md'
                      : 'bg-background hover:bg-slate-800 text-slate-300 border border-border'
                  }`}
                >
                  {step.key}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Emergency Request Creation Form */
        <form onSubmit={handleDispatch} className="p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-2xl space-y-6">
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-200 leading-relaxed">
              <strong>Medical Emergency Protocol:</strong> Dispatching will alert the nearest hospital emergency department and allocate the closest available Advanced Cardiac Life Support (ACLS) ambulance.
            </div>
          </div>

          {/* Destination Hospital */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Select Receiving Hospital Emergency Trauma Unit
            </label>
            <select
              value={selectedHospitalId}
              onChange={(e) => setSelectedHospitalId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-rose-500 font-medium"
            >
              {hospitals.map((h) => {
                const id = h._id || h.id;
                return (
                  <option key={id} value={id}>
                    {h.name} — ({h.distanceKm?.toFixed(1) || '2.4'} km away)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Emergency Nature */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Nature of Emergency Condition
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {[
                'Severe Chest Tightness / Cardiac',
                'Acute Breathing Difficulty',
                'Severe Road Trauma / Fracture',
                'Sudden Stroke Symptoms / Paralysis',
                'Unconsciousness / Collapse',
                'High Fever / Acute Pediatric Illness',
              ].map((item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setReason(item)}
                  className={`p-3 rounded-xl border text-left font-medium transition-all ${
                    reason === item
                      ? 'bg-rose-600/20 text-rose-300 border-rose-500/50 font-bold shadow-sm'
                      : 'bg-background text-slate-400 border-border hover:border-slate-700'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Specific Location Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Patient Location & Landmark Details
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Tower B, Flat 402, Jasola Vihar (Near Metro Pillar 114)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 rounded-xl bg-background border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={requesting}
            className="w-full py-3.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold tracking-wide shadow-xl shadow-rose-600/30 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
          >
            <Truck className="w-5 h-5 animate-bounce" />
            <span>{requesting ? 'Dispatching Paramedics...' : 'Dispatch Emergency Ambulance Now'}</span>
          </button>
        </form>
      )}
    </div>
  );
}

