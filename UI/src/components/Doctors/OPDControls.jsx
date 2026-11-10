import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  pauseConsultation,
  resumeConsultation,
  startConsultation,
  startOPD,
  stopConsultation,
} from "../../api/backend";
import {
  resetOpd,
  setCurrentAppointment,
  setOpdPaused,
  setOpdStarted,
} from "../../redux/slices/opdSlice";

const OPDControls = ({ refreshQueue }) => {
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const { opdStarted, opdPaused, currentAppointment } = useSelector(
    (state) => state.opd
  );

  // =========================
  // START / STOP OPD
  // =========================
  const handleOPDToggle = async () => {
    try {
      setLoading(true);

      if (!opdStarted) {
        // Explicitly start OPD
        await startOPD({ opdStarted: true });

        dispatch(setOpdStarted(true));
        dispatch(setOpdPaused(false));
        refreshQueue?.();
      } else {
        // Stop OPD (stops consultation session and clears queue)
        await stopConsultation();

        dispatch(resetOpd());
        refreshQueue?.();
      }
    } catch (error) {
      console.error("[OPDControls] Toggle failed:", error);
      alert(error.response?.data?.message || "OPD toggle failed");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // START CONSULTATION
  // =========================
  const handleStartConsultation = async () => {
    try {
      setLoading(true);
      const res = await startConsultation();

      dispatch(setCurrentAppointment(res.data.currentAppointment));
      dispatch(setOpdPaused(false));
      refreshQueue?.();
    } catch (error) {
      // If consultation is already running, gracefully adopt the active appointment
      if (error.response?.data?.currentAppointment) {
        dispatch(setCurrentAppointment(error.response.data.currentAppointment));
        dispatch(setOpdStarted(true));
        refreshQueue?.();
      } else {
        console.error(error);
        alert(error.response?.data?.message || "No patients in queue");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // PAUSE
  // =========================
  const handlePauseConsultation = async () => {
    try {
      setLoading(true);
      await pauseConsultation();
      dispatch(setOpdPaused(true));
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Pause failed");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // RESUME
  // =========================
  const handleResumeConsultation = async () => {
    try {
      setLoading(true);
      await resumeConsultation();
      dispatch(setOpdPaused(false));
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Resume failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl shadow flex-wrap items-center">
      {/* START / STOP OPD BUTTON */}
      <button
        onClick={handleOPDToggle}
        disabled={loading}
        className={`px-6 py-3 rounded-lg text-white font-medium transition-all ${
          opdStarted
            ? "bg-red-600 hover:bg-red-700"
            : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {opdStarted ? "Stop OPD" : "Start OPD"}
      </button>

      {/* START CONSULTATION — only when OPD started, not paused, and no current patient */}
      {opdStarted && !opdPaused && !currentAppointment && (
        <button
          onClick={handleStartConsultation}
          disabled={loading}
          className="px-6 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition-all disabled:bg-gray-400"
        >
          Start Consultation
        </button>
      )}

      {/* PAUSE CONSULTATION */}
      {opdStarted && !opdPaused && currentAppointment && (
        <button
          onClick={handlePauseConsultation}
          disabled={loading}
          className="px-6 py-3 rounded-lg bg-yellow-500 hover:bg-yellow-600 text-white font-medium transition-all disabled:bg-gray-400"
        >
          Pause Consultation
        </button>
      )}

      {/* RESUME CONSULTATION */}
      {opdStarted && opdPaused && (
        <button
          onClick={handleResumeConsultation}
          disabled={loading}
          className="px-6 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition-all disabled:bg-gray-400"
        >
          Resume Consultation
        </button>
      )}

      {/* Status indicator indicator pill */}
      <div className="ml-auto flex items-center gap-2">
        <span
          className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${
            opdStarted
              ? opdPaused
                ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
              : "bg-slate-800 text-slate-400 border-slate-700"
          }`}
        >
          {opdStarted
            ? opdPaused
              ? "OPD Paused"
              : "OPD Running"
            : "OPD Offline"}
        </span>
      </div>
    </div>
  );
};

export default OPDControls;
