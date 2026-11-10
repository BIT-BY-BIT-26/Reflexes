import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useToastStore } from '../store/useToastStore';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Droplet,
  ShieldCheck,
  Edit3,
  LogOut,
  FileText,
  Clock,
  HeartPulse,
} from 'lucide-react';
import Modal from '../components/common/Modal';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuthStore();
  const { addToast } = useToastStore();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [phone, setPhone] = useState(user?.phone || '+91 98765 43210');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || 'B+');
  const [gender, setGender] = useState(user?.gender || 'Female');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUser({ phone, bloodGroup, gender });
    addToast('Profile updated successfully!', 'success');
    setEditModalOpen(false);
  };

  const handleLogout = () => {
    logout();
    addToast('Logged out of patient portal', 'info');
    navigate('/login');
  };

  const formattedDob = user?.dob
    ? new Date(user.dob).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'May 14, 2001';

  return (
    <div className="w-full space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          <User className="w-6 h-6 text-accentBlue" />
          <span>Patient Health Profile</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Manage your verified demographic data, emergency contacts, and medical preferences.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-card border border-border shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 pb-6 border-b border-border text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-slate-900 border-2 border-blue-500/40 p-1 shrink-0 overflow-hidden shadow-xl">
              <img
                src={user?.profileImage || '/assets/doctor.png'}
                alt={user?.name}
                className="w-full h-full object-cover rounded-xl"
                onError={(e) => {
                  e.target.src = '/assets/doctor.png';
                }}
              />
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h2 className="font-display font-bold text-xl text-white">
                  {user?.name || 'Registered Patient'}
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  Role: {user?.role || 'PATIENT'}
                </span>
              </div>
              <p className="text-xs font-mono text-cyan-300 mt-0.5">
                Patient ID: {user?.patientId || user?.id || 'Registered'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {user?.email || ''}
              </p>
            </div>
          </div>

          <button
            onClick={() => setEditModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-blue-300 border border-blue-500/30 text-xs font-semibold transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Clinical Demographic Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-background border border-border space-y-1">
            <div className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
              <Droplet className="w-3.5 h-3.5 text-rose-400" />
              Blood Group
            </div>
            <div className="text-base font-bold text-white font-mono">{user?.bloodGroup || 'B+'}</div>
          </div>

          <div className="p-4 rounded-xl bg-background border border-border space-y-1">
            <div className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-sky-400" />
              Gender
            </div>
            <div className="text-base font-bold text-white font-mono">{user?.gender || 'Female'}</div>
          </div>

          <div className="p-4 rounded-xl bg-background border border-border space-y-1">
            <div className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              Birth Date
            </div>
            <div className="text-xs font-bold text-white font-mono">{formattedDob}</div>
          </div>

          <div className="p-4 rounded-xl bg-background border border-border space-y-1">
            <div className="text-[10px] font-mono text-slate-500 uppercase flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              Emergency Phone
            </div>
            <div className="text-xs font-bold text-white font-mono truncate">{user?.phone || '+91 9876543210'}</div>
          </div>
        </div>

        {/* Quick Portal Navigation */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            Patient Portal Management
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <button
              onClick={() => navigate('/patient-dashboard/appointments')}
              className="p-3.5 rounded-xl bg-background hover:bg-cardHover border border-border text-left space-y-1 transition-colors"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span>My Appointments</span>
                <Calendar className="w-4 h-4 text-blue-400" />
              </div>
              <p className="text-[11px] text-slate-400">View upcoming & previous visits</p>
            </button>

            <button
              onClick={() => navigate('/patient-dashboard/reports')}
              className="p-3.5 rounded-xl bg-background hover:bg-cardHover border border-border text-left space-y-1 transition-colors"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span>Health Vault</span>
                <FileText className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-[11px] text-slate-400">Diagnostic lab & radiology files</p>
            </button>

            <button
              onClick={() => navigate('/patient-dashboard/queue')}
              className="p-3.5 rounded-xl bg-background hover:bg-cardHover border border-border text-left space-y-1 transition-colors"
            >
              <div className="font-bold text-white flex items-center justify-between">
                <span>Active OPD Queue</span>
                <Clock className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="text-[11px] text-slate-400">Check live token queue position</p>
            </button>
          </div>
        </div>

        {/* Logout */}
        <div className="pt-4 border-t border-border flex items-center justify-between">
          <span className="text-[11px] font-mono text-slate-500">
            MediTrack Encrypted Session
          </span>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Update Personal Health Profile">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Contact Cellular Phone</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

