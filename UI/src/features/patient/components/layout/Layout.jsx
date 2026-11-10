import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import BottomNav from './BottomNav';
import NotificationToast from '../common/NotificationToast';
import { useAuthStore } from '../../store/useAuthStore';
import { useQueueStore } from '../../store/useQueueStore';
import { useEmergencyStore } from '../../store/useEmergencyStore';

export default function Layout() {
  const { tryAutoLogin, isLoggedIn } = useAuthStore();
  const { loadQueue } = useQueueStore();
  const { loadActive } = useEmergencyStore();

  useEffect(() => {
    tryAutoLogin();
  }, [tryAutoLogin]);

  useEffect(() => {
    if (isLoggedIn) {
      loadQueue();
      loadActive();
    }
  }, [isLoggedIn, loadQueue, loadActive]);

  return (
    <div className="min-h-screen bg-background text-slate-100 flex flex-col font-sans pb-16 lg:pb-0">
      <Navbar />

      <main className="flex-1 w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-6">
        <Outlet />
      </main>

      <footer className="hidden lg:block border-t border-border bg-card/40 py-6 text-center text-xs text-slate-500 font-mono">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>MediTrack Patient Ecosystem • Connected to MediReach Clinical Backend</span>
          <span className="text-slate-400">Emergency Hotline: 108 / 112 • 24x7 Ambulance Support</span>
        </div>
      </footer>

      <BottomNav />
      <NotificationToast />
    </div>
  );
}

