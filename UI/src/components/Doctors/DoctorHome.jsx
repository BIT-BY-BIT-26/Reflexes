import React, { useEffect, useCallback } from "react";
import DoctorCards from "./DoctorCards";
import IntroSection from "../Hospitals/IntroSection";
import QueueList from "./QueueList";
import CurrentPatient from "./CurrentPatient";
import OPDControls from "./OPDControls";
import DoctorAnalytics from "../../features/doctor/DoctorAnalytics";
import socket from "../../socket";

import {
  getConfirmedAppointments,
  getCurrentPatient,
  getDoctorStatus,
  completeAppointment as completeAppointmentApi,
  callNext as callNextApi,
  skipPatient as skipPatientApi,
} from "../../api/backend";

import { useDispatch, useSelector } from "react-redux";

import {
  setOpdPaused,
  setOpdStarted,
  setCurrentAppointment,
  setAppointments,
} from "../../redux/slices/opdSlice";

const DoctorHome = () => {
  const dispatch = useDispatch();

  const {
    opdStarted,
    opdPaused,
    currentAppointment,
    appointments,
  } = useSelector((state) => state.opd);

  // ==========================================
  // FETCH QUEUE (Today's Confirmed Offline Patients)
  // ==========================================
  const fetchQueue = useCallback(async () => {
    try {
      const { data } = await getConfirmedAppointments();
      dispatch(setAppointments(data.appointments || data));
    } catch (error) {
      console.log("[DoctorHome] Queue fetch error:", error);
    }
  }, [dispatch]);

  // ==========================================
  // FETCH CURRENT PATIENT & SYNC OPD STATUS
  // ==========================================
  const fetchCurrentPatient = useCallback(async () => {
    try {
      const { data } = await getCurrentPatient();

      // If this endpoint succeeds with 200, OPD is actively started in the backend
      dispatch(setOpdStarted(true));

      dispatch(setCurrentAppointment(data.currentAppointment || null));

      if (typeof data.opdPaused === "boolean") {
        dispatch(setOpdPaused(data.opdPaused));
      }
    } catch (error) {
      if (
        error.response?.status === 400 &&
        error.response?.data?.message === "OPD not started"
      ) {
        dispatch(setOpdStarted(false));
        dispatch(setOpdPaused(false));
        dispatch(setCurrentAppointment(null));
      } else {
        console.log("[DoctorHome] Current patient error:", error);
      }
    }
  }, [dispatch]);

  // ==========================================
  // INITIAL LOAD ON MOUNT & PAGE REFRESH
  // ==========================================
  useEffect(() => {
    // 1. Sync real status from backend so refresh doesn't lose state
    fetchCurrentPatient();
    // 2. Load today's appointment queue
    fetchQueue();
  }, [fetchCurrentPatient, fetchQueue]);

  // Sync whenever opdStarted turns true
  useEffect(() => {
    if (opdStarted) {
      fetchCurrentPatient();
      fetchQueue();
    }
  }, [opdStarted, fetchCurrentPatient, fetchQueue]);

  // ==========================================
  // REAL-TIME SOCKET EVENTS
  // ==========================================
  useEffect(() => {
    const handleQueueUpdated = () => {
      fetchCurrentPatient();
      fetchQueue();
    };

    const handleOpdPaused = () => {
      dispatch(setOpdPaused(true));
    };

    const handleOpdResumed = () => {
      dispatch(setOpdPaused(false));
      fetchCurrentPatient();
      fetchQueue();
    };

    const handleOpdStopped = () => {
      dispatch(setOpdStarted(false));
      dispatch(setOpdPaused(false));
      dispatch(setCurrentAppointment(null));
      fetchQueue();
    };

    socket.on("queueUpdated", handleQueueUpdated);
    socket.on("opdPaused", handleOpdPaused);
    socket.on("opdResumed", handleOpdResumed);
    socket.on("opdStopped", handleOpdStopped);
    socket.on("new-appointment", fetchQueue);

    return () => {
      socket.off("queueUpdated", handleQueueUpdated);
      socket.off("opdPaused", handleOpdPaused);
      socket.off("opdResumed", handleOpdResumed);
      socket.off("opdStopped", handleOpdStopped);
      socket.off("new-appointment", fetchQueue);
    };
  }, [fetchCurrentPatient, fetchQueue, dispatch]);

  // ==========================================
  // COMPLETE APPOINTMENT
  // ==========================================
  const handleComplete = async (id) => {
    try {
      const { data } = await completeAppointmentApi(id);

      if (data.currentAppointment) {
        dispatch(setCurrentAppointment(data.currentAppointment));
      } else {
        dispatch(setCurrentAppointment(null));
        if (data.message?.toLowerCase().includes("opd ended")) {
          dispatch(setOpdStarted(false));
          dispatch(setOpdPaused(false));
        }
      }

      fetchQueue();
    } catch (error) {
      console.error("[DoctorHome] complete appointment failed:", error);
      alert(error.response?.data?.message || "Complete failed");
    }
  };

  // ==========================================
  // CALL NEXT PATIENT
  // ==========================================
  const handleCallNext = async () => {
    try {
      const { data } = await callNextApi();
      dispatch(setCurrentAppointment(data.currentAppointment || null));

      if (
        !data.currentAppointment &&
        data.message?.toLowerCase().includes("opd ended")
      ) {
        dispatch(setOpdStarted(false));
        dispatch(setOpdPaused(false));
      }

      fetchQueue();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Call next failed");
    }
  };

  // ==========================================
  // SKIP PATIENT
  // ==========================================
  const handleSkip = async () => {
    try {
      const { data } = await skipPatientApi();
      dispatch(setCurrentAppointment(data.currentAppointment || null));

      if (
        !data.currentAppointment &&
        data.message?.toLowerCase().includes("ended")
      ) {
        dispatch(setOpdStarted(false));
        dispatch(setOpdPaused(false));
      }

      fetchQueue();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Skip failed");
    }
  };

  // ==========================================
  // UI RENDER
  // ==========================================
  return (
    <div className="space-y-6">
      <IntroSection />
      <DoctorCards />

      {/* OPD Controls bar */}
      <OPDControls refreshQueue={fetchQueue} />

      {/* Active Consultation & Queue Display */}
      {opdStarted ? (
        <div className="min-h-[500px] flex flex-col lg:flex-row gap-6">
          <div className="flex-1 min-h-[380px]">
            <CurrentPatient
              appointment={currentAppointment}
              onComplete={handleComplete}
              onSkip={handleSkip}
              onCallNext={handleCallNext}
            />
          </div>

          <div className="flex-1 min-h-[380px]">
            <QueueList appointments={appointments} />
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-xl font-bold text-white">Today's Appointment Queue</h3>
              <p className="text-xs text-gray-400 mt-1">
                {appointments.length} patient(s) waiting. Click "Start OPD" above to start calling tokens.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              OPD Offline
            </span>
          </div>
          <QueueList appointments={appointments} />
        </div>
      )}

      <DoctorAnalytics />
    </div>
  );
};

export default DoctorHome;
