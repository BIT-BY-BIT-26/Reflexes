import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentApi } from '../api/appointmentApi';
import AppointmentCard from '../components/appointment/AppointmentCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Calendar, Filter, Plus, ArrowRight, ShieldCheck } from 'lucide-react';

export default function AppointmentsPage() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All'); // 'All' | 'Upcoming' | 'Completed'

  useEffect(() => {
    async function fetchAppointments() {
      setLoading(true);
      try {
        const list = await appointmentApi.getMyAppointments();
        setAppointments(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchAppointments();
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'All') return appointments;
    if (filter === 'Upcoming') {
      return appointments.filter((a) => a.status === 'CONFIRMED' || a.status === 'PENDING');
    }
    if (filter === 'Completed') {
      return appointments.filter((a) => a.status === 'COMPLETED');
    }
    return appointments;
  }, [appointments, filter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-6 h-6 text-accentBlue" />
            <span>My Booked Consultations</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            View scheduled hospital appointments, assigned tokens, and status history.
          </p>
        </div>

        <button
          onClick={() => navigate('/patient-dashboard/hospitals')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold transition-all shadow-md shadow-blue-500/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Appointment</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex rounded-xl bg-card p-1 border border-border w-fit text-xs font-semibold">
        {['All', 'Upcoming', 'Completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              filter === tab
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 shadow-sm font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Appointment Cards */}
      {loading ? (
        <LoadingSpinner text="Fetching your booked clinical consultations..." />
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-card border border-border text-slate-400 space-y-4">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-white">No Consultations Found</h3>
            <p className="text-xs mt-1">You have no {filter.toLowerCase()} appointments scheduled at this time.</p>
          </div>
          <button
            onClick={() => navigate('/patient-dashboard/hospitals')}
            className="px-5 py-2.5 rounded-xl bg-primaryBlue text-white text-xs font-bold shadow-md shadow-blue-500/20"
          >
            Explore Hospitals & Book
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((appointment) => (
            <AppointmentCard
              key={appointment.id || appointment._id}
              appointment={appointment}
            />
          ))}
        </div>
      )}
    </div>
  );
}
