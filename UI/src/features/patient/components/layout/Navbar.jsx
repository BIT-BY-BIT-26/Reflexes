import React, { useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useEmergencyStore } from '../../store/useEmergencyStore';
import { useDispatch, useSelector } from 'react-redux';
import { logout as reduxLogout } from '../../../../redux/slices/authSlice';
import {
  HeartPulse,
  Calendar,
  Users,
  Building2,
  Pill,
  FileText,
  Bot,
  Truck,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Activity,
} from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isLoggedIn, logout } = useAuthStore();
  const reduxUser = useSelector((state) => state.auth?.user);
  const activeUser = user || reduxUser;

  const { hasActive } = useEmergencyStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    dispatch(reduxLogout());
    navigate('/login');
  };

  const navLinks = [
    { to: '/patient-dashboard', label: 'Home', icon: Activity, end: true },
    { to: '/patient-dashboard/hospitals', label: 'Hospitals', icon: Building2 },
    { to: '/patient-dashboard/appointments', label: 'Appointments', icon: Calendar },
    { to: '/patient-dashboard/queue', label: 'Live Queue', icon: Users },
    { to: '/patient-dashboard/pharmacy', label: 'Pharmacy', icon: Pill },
    { to: '/patient-dashboard/reports', label: 'Reports', icon: FileText },
    { to: '/patient-dashboard/assistant', label: 'AI Assistant', icon: Bot },
  ];

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/patient-dashboard" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-primaryBlue group-hover:scale-105 transition-transform shadow-lg shadow-blue-500/10">
              <HeartPulse className="w-6 h-6 text-accentBlue animate-pulse" />
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                MediReach
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Patient
                </span>
              </span>
              <p className="text-[10px] text-slate-400 font-medium -mt-1 hidden sm:block">
                Smart Hospital & Queue Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                      isActive
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 shadow-sm'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60 border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Action Area: Emergency + Profile */}
          <div className="flex items-center gap-3">
            {/* Quick Emergency Button */}
            <Link
              to="/patient-dashboard/emergency"
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                hasActive
                  ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/30'
                  : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span className="hidden sm:inline">
                {hasActive ? 'Ambulance En Route' : 'Emergency SOS'}
              </span>
            </Link>

            {/* User Profile and Logout */}
            <div className="flex items-center gap-2">
              <Link
                to="/patient-dashboard/profile"
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-card hover:bg-cardHover border border-border text-xs text-slate-200 transition-colors"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-300 font-bold text-xs">
                  {activeUser?.name ? activeUser.name[0].toUpperCase() : 'P'}
                </div>
                <span className="hidden sm:inline font-semibold">{activeUser?.name || 'Patient'}</span>
              </Link>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white lg:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-border bg-card px-4 pt-2 pb-4 space-y-1 shadow-2xl">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold ${
                    isActive
                      ? 'bg-blue-600/20 text-accentBlue font-bold'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 text-cyan-400" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
}
