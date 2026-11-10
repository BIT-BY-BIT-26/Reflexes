import React, { useEffect } from 'react';
import HeroBanner from '../components/home/HeroBanner';
import QuickAccessRow from '../components/home/QuickAccessRow';
import NearbyHospitalsList from '../components/home/NearbyHospitalsList';
import { useAuthStore } from '../store/useAuthStore';
import { useHospitalStore } from '../store/useHospitalStore';
import { Bell, ShieldCheck, HeartPulse } from 'lucide-react';

export default function HomePage() {
  const { user } = useAuthStore();
  const { nearbyHospitals, init, loading } = useHospitalStore();

  useEffect(() => {
    init();
  }, [init]);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Patient Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-400 font-medium tracking-wide">
            Welcome Back,
          </span>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <span>{user?.name || 'Patient'}</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Role: {user?.role || 'PATIENT'}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>OPD Telemetry: Connected</span>
          </div>
        </div>
      </div>

      {/* Hero Banner with Queue integration */}
      <HeroBanner />

      {/* Quick Access Icons */}
      <QuickAccessRow />

      {/* Nearby Hospitals Grid */}
      <NearbyHospitalsList hospitals={nearbyHospitals} />
    </div>
  );
}

