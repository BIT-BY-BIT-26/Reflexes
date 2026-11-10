import React, { useState, useMemo } from 'react';
import Modal from '../common/Modal';
import { appointmentApi } from '../../api/appointmentApi';
import { useToastStore } from '../../store/useToastStore';
import { Calendar, Clock, AlertCircle, CheckCircle2, Building2, Stethoscope, FileText } from 'lucide-react';

const REASON_OPTIONS = [
  "General Consultation",
  "Follow-up",
  "Prescription Renewal",
  "Test Report Discussion",
  "Emergency",
  "Other",
];

export default function BookAppointmentModal({ isOpen, onClose, doctor, hospitalId, onBookingSuccess }) {
  const { addToast } = useToastStore();

  const availableSchedules = useMemo(() => {
    return (doctor?.opdSchedule || []).filter((s) => s.isAvailable);
  }, [doctor]);

  const availableDayNames = useMemo(() => {
    return availableSchedules.map((s) => s.day);
  }, [availableSchedules]);

  // Helper to format date as YYYY-MM-DD
  const formatDateStr = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Compute the initial default valid date
  const initialDateStr = useMemo(() => {
    const now = new Date();
    // Scan up to 30 days ahead to find first valid slot
    for (let i = 0; i < 30; i++) {
      const candidate = new Date(now);
      candidate.setDate(candidate.getDate() + i);

      const dayName = candidate.toLocaleDateString("en-US", {
        weekday: "long",
        timeZone: "Asia/Kolkata",
      });

      const sched = availableSchedules.find((s) => s.day === dayName);
      if (sched) {
        if (i === 0) {
          // If candidate is today, check if booking is still open
          const [hour, minute] = sched.from.split(':').map(Number);
          const bookingClose = new Date(candidate);
          bookingClose.setHours(hour, minute, 0, 0);
          bookingClose.setMinutes(bookingClose.getMinutes() - 30);
          if (now < bookingClose) {
            return formatDateStr(candidate);
          }
        } else {
          return formatDateStr(candidate);
        }
      }
    }
    // Fallback tomorrow
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 1);
    return formatDateStr(fallback);
  }, [availableSchedules]);

  const [selectedDate, setSelectedDate] = useState(initialDateStr);
  const [appointmentType, setAppointmentType] = useState('offline');
  const [reason, setReason] = useState('General Consultation');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!doctor) return null;

  // Validate the currently selected date
  const validation = useMemo(() => {
    if (!selectedDate) {
      return { isValid: false, message: 'Please select an appointment date.' };
    }

    if (availableSchedules.length === 0) {
      return {
        isValid: false,
        message: 'This doctor has not published an OPD schedule yet.',
      };
    }

    const picked = new Date(`${selectedDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pickedFloor = new Date(picked);
    pickedFloor.setHours(0, 0, 0, 0);

    if (pickedFloor < today) {
      return { isValid: false, message: 'Past dates cannot be selected.' };
    }

    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 30);
    if (pickedFloor > maxDate) {
      return { isValid: false, message: 'Appointments can only be booked up to 30 days in advance.' };
    }

    const dayName = picked.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: "Asia/Kolkata",
    });

    const sched = availableSchedules.find((s) => s.day === dayName);
    if (!sched) {
      return {
        isValid: false,
        message: `Dr. ${doctor.name || 'Doctor'} is not available on ${dayName}s. Available days: ${availableDayNames.join(', ')}`,
      };
    }

    // Check same-day booking close (30 mins before OPD start)
    if (pickedFloor.getTime() === today.getTime()) {
      const [hour, minute] = sched.from.split(':').map(Number);
      const bookingClose = new Date();
      bookingClose.setHours(hour, minute, 0, 0);
      bookingClose.setMinutes(bookingClose.getMinutes() - 30);

      const now = new Date();
      if (now > bookingClose) {
        return {
          isValid: false,
          message: `Booking is closed for today's OPD (${sched.from} session closes at ${bookingClose.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}). Please select an upcoming date.`,
        };
      }
    }

    return {
      isValid: true,
      dayName,
      schedule: sched,
    };
  }, [selectedDate, availableSchedules, availableDayNames, doctor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validation.isValid) {
      addToast(validation.message, 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      // Build date with doctor's OPD start time
      const timeStr = validation.schedule?.from || '10:00';
      const fullDateTime = new Date(`${selectedDate}T${timeStr}:00`);

      const res = await appointmentApi.createAppointment({
        doctorId: doctor._id || doctor.id,
        date: fullDateTime.toISOString(),
        appointmentType,
        reason,
        description: description.trim(),
      });

      const tokenNo = res.appointment?.token ? `#${res.appointment.token}` : 'Reserved';
      addToast(`Appointment scheduled successfully! Assigned Token ${tokenNo}`, 'success');

      if (onBookingSuccess) onBookingSuccess(res);
      onClose();
    } catch (err) {
      addToast(err.message || 'Failed to book appointment', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const todayStr = formatDateStr(new Date());
  const maxDateStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return formatDateStr(d);
  })();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Book Doctor Consultation">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Doctor Spotlight Banner */}
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-background border border-border">
          <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden shrink-0">
            <img
              src={doctor.profile_photo || '/assets/doctor.png'}
              alt={doctor.name || 'Doctor'}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = '/assets/doctor.png';
              }}
            />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-display font-bold text-sm text-white truncate">
              {doctor.name || 'Doctor Specialist'}
            </h4>
            <p className="text-xs text-accentBlue font-medium truncate">
              {doctor.position || doctor.departmentName || 'Physician'}
            </p>
            <p className="text-[11px] text-slate-400 font-mono truncate">
              {doctor.hospitalName || 'Medical Center'}
            </p>
          </div>
          {doctor.consultationFee && (
            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-400 block font-mono">OPD Fee</span>
              <span className="text-xs font-bold text-emerald-400 font-mono">₹{doctor.consultationFee}</span>
            </div>
          )}
        </div>

        {/* Doctor's Published OPD Days */}
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              Doctor's Available OPD Schedule
            </span>
            <span className="text-[10px] font-mono text-cyan-300">Asia/Kolkata</span>
          </div>

          {availableSchedules.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {availableSchedules.map((s, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded text-[11px] font-mono bg-blue-500/15 text-blue-300 border border-blue-500/30"
                >
                  <strong>{s.day}</strong>: {s.from} - {s.to}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-rose-400 italic">No available OPD schedule found for this doctor.</p>
          )}
        </div>

        {/* Consultation Format */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Consultation Format</label>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setAppointmentType('offline')}
              className={`p-3 rounded-xl border text-center transition-all ${
                appointmentType === 'offline'
                  ? 'bg-blue-600/20 text-blue-300 border-blue-500/50 shadow-sm font-bold'
                  : 'bg-background text-slate-400 border-border hover:border-slate-700'
              }`}
            >
              🏥 In-Person OPD
              <span className="block text-[10px] text-slate-400 font-normal mt-0.5">Visit clinic with live queue token</span>
            </button>
            <button
              type="button"
              onClick={() => setAppointmentType('online')}
              className={`p-3 rounded-xl border text-center transition-all ${
                appointmentType === 'online'
                  ? 'bg-blue-600/20 text-blue-300 border-blue-500/50 shadow-sm font-bold'
                  : 'bg-background text-slate-400 border-border hover:border-slate-700'
              }`}
            >
              💻 Video Telehealth
              <span className="block text-[10px] text-slate-400 font-normal mt-0.5">Virtual online consultation</span>
            </button>
          </div>
        </div>

        {/* Date Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span>Appointment Date</span>
            <span className="text-[10px] text-slate-400">Available up to 30 days</span>
          </label>
          <input
            type="date"
            required
            min={todayStr}
            max={maxDateStr}
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
          />

          {/* Validation Status Badge */}
          {validation.isValid ? (
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-[11px] text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span>
                Available on <strong>{validation.dayName}</strong> ({validation.schedule.from} - {validation.schedule.to}). Queue token will be allocated upon booking.
              </span>
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-[11px] text-rose-300">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-400 mt-0.5" />
              <span>{validation.message}</span>
            </div>
          )}
        </div>

        {/* Reason for Visit (Mongoose Enum dropdown) */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">
            Consultation Category <span className="text-rose-400">*</span>
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-xs text-white focus:outline-none focus:border-blue-500"
          >
            {REASON_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-slate-900 text-white">
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Medical Notes / Symptoms */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Primary Symptoms / Clinical Notes</label>
          <textarea
            rows={2}
            placeholder="e.g. Fever for 3 days, body ache, current medications or allergies..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 rounded-xl bg-background border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !validation.isValid}
            className="px-5 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? 'Reserving Token...' : 'Confirm Appointment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
