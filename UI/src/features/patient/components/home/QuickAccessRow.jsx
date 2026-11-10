import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  UserCheck,
  Truck,
  Pill,
  Bot,
  ArrowRight,
} from 'lucide-react';

export default function QuickAccessRow() {
  const navigate = useNavigate();

  const services = [
    {
      title: 'Find Hospitals',
      subtitle: 'Accredited Centers',
      icon: Building2,
      color: 'from-blue-600/20 to-blue-900/30 border-blue-500/30 text-blue-400',
      action: () => navigate('/patient-dashboard/hospitals'),
    },
    {
      title: 'Top Doctors',
      subtitle: 'Specialist Directory',
      icon: UserCheck,
      color: 'from-cyan-600/20 to-cyan-900/30 border-cyan-500/30 text-cyan-400',
      action: () => navigate('/patient-dashboard/hospitals'),
    },
    {
      title: 'Emergency SOS',
      subtitle: '24/7 Ambulance Fleet',
      icon: Truck,
      color: 'from-rose-600/20 to-rose-900/30 border-rose-500/40 text-rose-400',
      action: () => navigate('/patient-dashboard/emergency'),
      highlight: true,
    },
    {
      title: 'Pharmacy',
      subtitle: 'Medicines & Inventory',
      icon: Pill,
      color: 'from-emerald-600/20 to-emerald-900/30 border-emerald-500/30 text-emerald-400',
      action: () => navigate('/patient-dashboard/pharmacy'),
    },
    {
      title: 'AI Assistant',
      subtitle: 'Symptom & Queue AI',
      icon: Bot,
      color: 'from-purple-600/20 to-purple-900/30 border-purple-500/30 text-purple-400',
      action: () => navigate('/patient-dashboard/assistant'),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-display font-bold text-white tracking-tight">
          Quick Access Services
        </h2>
        <span className="text-xs font-mono text-slate-400">Tap to browse</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {services.map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              onClick={item.action}
              className={`group relative p-4 rounded-xl border bg-gradient-to-b ${item.color} cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/40 flex flex-col justify-between`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-lg bg-background/80 border border-border group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
