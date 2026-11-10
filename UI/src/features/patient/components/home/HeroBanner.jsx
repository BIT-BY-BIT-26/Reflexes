import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { useQueueStore } from '../../store/useQueueStore';

export default function HeroBanner() {
  const navigate = useNavigate();
  const { queue } = useQueueStore();
  const hasQueue = queue?.hasActiveQueue;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-blue-900/50 shadow-2xl bg-gradient-to-r from-card via-[#0c1322] to-card">
      {/* Background Graphic overlay */}
      <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-overlay">
        <img
          src="/assets/home.jpg"
          alt="Healthcare background"
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      </div>

      <div className="relative p-6 sm:p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 z-10">
        <div className="max-w-xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-accentBlue" />
            <span>Smart OPD Queue Telemetry</span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
            Skip the Wait, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300">
              Book with Ease
            </span>
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Schedule appointments across top accredited hospitals and monitor your consultation queue position in real time directly from your device.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/patient-dashboard/hospitals')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold tracking-wide shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {hasQueue && (
              <button
                onClick={() => navigate('/patient-dashboard/queue')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all animate-pulse"
              >
                <Users className="w-4 h-4" />
                <span>Active Token #{queue.yourToken} (Current: #{queue.currentToken})</span>
              </button>
            )}
          </div>
        </div>

        {/* Live OPD status widget */}
        <div className="w-full md:w-72 p-4 rounded-xl bg-background/80 border border-border backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">TELEMETRY POST</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live OPD
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-400">Target Clinical Hospital</div>
            <div className="text-sm font-bold text-white truncate">Apex Multi-Specialty</div>
          </div>

          <div className="pt-2 border-t border-border/80 flex items-center justify-between text-xs">
            <span className="text-slate-400">Avg. Wait Time</span>
            <span className="font-mono text-accentBlue font-bold">12 - 15 mins</span>
          </div>
        </div>
      </div>
    </div>
  );
}

