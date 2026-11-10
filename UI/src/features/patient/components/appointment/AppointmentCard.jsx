import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, Building2, User, Users, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AppointmentCard({ appointment }) {
  const navigate = useNavigate();

  const isConfirmed = appointment.status === 'CONFIRMED';
  const isCompleted = appointment.status === 'COMPLETED';
  const isPending = appointment.status === 'PENDING';

  const appointmentDate = new Date(appointment.date);
  const formattedDate = appointmentDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = appointmentDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="bg-card border border-border hover:border-blue-500/40 rounded-xl p-5 space-y-4 shadow-lg transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-border overflow-hidden shrink-0 flex items-center justify-center">
            <img
              src={appointment.doctorProfilePhoto || '/assets/doctor.png'}
              alt={appointment.doctorName}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = '/assets/doctor.png';
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold uppercase">
                {appointment.appointmentType || 'OPD Consultation'}
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${isConfirmed
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : isCompleted
                      ? 'bg-slate-700/40 text-slate-300 border-slate-600'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                  }`}
              >
                {appointment.status}
              </span>
            </div>
            <h3 className="font-display font-bold text-sm text-white mt-1">
              {appointment.doctorName}
            </h3>
            <p className="text-xs text-blue-400 font-medium">
              {appointment.department || appointment.departmentName || "Clinical Department"}
            </p>
          </div>
        </div>

        {appointment.token && (
          <div className="text-left sm:text-right bg-blue-950/40 border border-blue-500/20 px-3 py-2 rounded-lg">
            <div className="text-[10px] font-mono text-slate-400 uppercase">Token Assigned</div>
            <div className="text-lg font-mono font-bold text-cyan-300">
              #{appointment.token}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="truncate">{appointment.hospital || appointment.hospitalName || "Hospital"}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
          <span>{formattedDate} at {formattedTime}</span>
        </div>
      </div>

      {appointment.reason && (
        <div className="p-2.5 rounded-lg bg-background border border-border text-xs text-slate-300">
          <span className="font-semibold text-slate-400">Chief Complaint: </span>
          <span>{appointment.reason}</span>
        </div>
      )}

      {/* Action footer */}
      <div className="pt-2 flex items-center justify-between">
        <span className="text-[11px] font-mono text-slate-500">
          ID: {appointment.id || appointment._id}
        </span>

        {isConfirmed && (
          <button
            onClick={() => navigate('/patient-dashboard/queue')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-primaryBlue hover:bg-accentBlue text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Users className="w-4 h-4" />
            <span>Track Live Queue</span>
          </button>
        )}
      </div>
    </div>
  );
}


