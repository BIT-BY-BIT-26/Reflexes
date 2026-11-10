import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Calendar, Users, User } from 'lucide-react';
import { useQueueStore } from '../../store/useQueueStore';

export default function BottomNav() {
  const { queue } = useQueueStore();
  const hasQueue = queue?.hasActiveQueue;

  const tabs = [
    { to: '/patient-dashboard', label: 'Home', icon: Home, end: true },
    { to: '/patient-dashboard/appointments', label: 'Appointments', icon: Calendar },
    { to: '/patient-dashboard/queue', label: 'Queue', icon: Users, badge: hasQueue ? `Token ${queue.yourToken}` : null },
    { to: '/patient-dashboard/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-lg border-t border-border px-2 py-1.5 shadow-2xl">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all duration-150 ${
                  isActive
                    ? 'text-accentBlue font-bold scale-105'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge && (
                  <span className="absolute -top-1.5 -right-3 text-[9px] font-mono font-bold bg-blue-600 text-white px-1 rounded-full animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}
