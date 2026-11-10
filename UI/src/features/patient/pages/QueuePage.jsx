import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueueStore } from '../store/useQueueStore';
import { useAuthStore } from '../store/useAuthStore';
import {
  Users,
  Clock,
  Ticket,
  Stethoscope,
  Play,
  Pause,
  AlertCircle,
  CheckCircle2,
  Video,
  Sparkles,
  RefreshCw,
  Volume2,
  VolumeX,
  Building2,
  Activity,
  ArrowRight,
  PhoneCall,
  X,
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function QueuePage() {
  const navigate = useNavigate();
  const {
    queue,
    loading,
    loadQueue,
    audioEnabled,
    toggleAudio,
    isSimulated,
    loadSimulatedQueue,
    advanceTokenSimulated,
    togglePauseSimulated,
    simulateDoctorCall,
    callModal,
    closeCallModal,
  } = useQueueStore();

  const { isLoggedIn } = useAuthStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await loadQueue();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  if (loading && !queue) {
    return <LoadingSpinner text="Connecting to OPD live queue telemetry stream..." />;
  }

  const hasActive = queue?.hasActiveQueue;
  const currentToken = queue?.currentToken ?? 0;
  const yourToken = queue?.yourToken ?? 0;
  const patientsAhead = queue?.patientsAhead ?? Math.max(0, yourToken - currentToken);
  const isYourTurn = currentToken === yourToken && yourToken > 0;
  const isTurnDone = currentToken > yourToken && yourToken > 0;
  const isPaused = queue?.isPaused ?? false;
  const isOpdClosed = queue?.isOpdClosed ?? false;

  const estimatedMinutes = patientsAhead * 12;
  const progressPercent =
    yourToken > 0 ? Math.min(100, Math.round((currentToken / yourToken) * 100)) : 0;

  return (
    <div className="w-full space-y-6 animate-fadeIn pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
              <Users className="w-6 h-6 text-accentBlue" />
              <span>Live OPD Queue Tracker</span>
            </h1>
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time WebSocket telemetry synchronized with hospital consultation room
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Audio Announcement Switch */}
          <button
            onClick={toggleAudio}
            title={audioEnabled ? 'Voice announcement enabled' : 'Voice announcement muted'}
            className={`p-2 rounded-xl border text-xs font-mono transition-all flex items-center gap-1.5 ${
              audioEnabled
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-300 hover:bg-blue-600/30'
                : 'bg-card border-border text-slate-500 hover:text-slate-300'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4 text-accentBlue" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline text-[11px]">
              {audioEnabled ? 'Voice On' : 'Voice Muted'}
            </span>
          </button>

          {/* Sync / Refresh Button */}
          <button
            onClick={handleManualRefresh}
            title="Sync with Live Hospital Telemetry"
            className="p-2 rounded-xl bg-card border border-border text-slate-300 hover:text-white hover:border-slate-600 transition-all flex items-center gap-1.5 text-xs font-mono"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-accentBlue' : ''}`} />
            <span className="hidden sm:inline text-[11px]">Sync</span>
          </button>

          {/* OPD Status Pill */}
          <span
            className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 ${
              isOpdClosed
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                : isPaused
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            <span>{isOpdClosed ? 'OPD Closed' : isPaused ? 'OPD Paused' : 'OPD Ongoing'}</span>
          </span>
        </div>
      </div>

      {/* Simulation Banner Notice (if running demo mode) */}
      {isSimulated && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Interactive Simulator Mode Active — Live socket demonstration preview.</span>
          </div>
          <button
            onClick={loadQueue}
            className="text-[11px] font-bold text-cyan-200 underline hover:text-white"
          >
            Switch to Live Telemetry
          </button>
        </div>
      )}

      {!hasActive ? (
        /* Empty State */
        <div className="p-10 sm:p-14 text-center rounded-3xl bg-card border border-border text-slate-400 space-y-5 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-primaryBlue mx-auto shadow-lg shadow-blue-500/10">
            <Ticket className="w-8 h-8 text-accentBlue" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-lg sm:text-xl font-display font-bold text-white">
              No Active Queue For Today
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              You do not have an active confirmed OPD appointment token scheduled for today. Once an
              appointment is confirmed by the doctor, your live token position will track here in real time.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate('/patient-dashboard/hospitals')}
              className="px-5 py-2.5 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>Find Doctor & Book Token</span>
            </button>
            <button
              onClick={loadSimulatedQueue}
              className="px-5 py-2.5 rounded-xl bg-cardHover border border-border text-slate-200 hover:text-white text-xs font-bold transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Preview Demo Queue Simulator</span>
            </button>
          </div>
        </div>
      ) : (
        /* Active Queue Content */
        <div className="space-y-6">
          {/* Doctor & Facility Header Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0c162c] via-card to-[#0e172a] border border-blue-500/25 p-5 sm:p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-accentBlue shrink-0 shadow-md">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold uppercase">
                      {queue.department || 'Outpatient Department'}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Room 104 • OPD Wing
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-display font-bold text-white mt-1">
                    {queue.doctorName?.startsWith('Dr.') ? queue.doctorName : `Dr. ${queue.doctorName || 'Attending Specialist'}`}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Apex Multi-Specialty Hospital • Accredited Consultation Facility
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">
                  OPD Live Status
                </span>
                <span className="text-xs font-bold text-slate-200 mt-0.5 block">
                  {queue.notification || 'Consultation session active.'}
                </span>
              </div>
            </div>
          </div>

          {/* Hero Token Status Board */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Currently Serving Token Card */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#141E33] via-[#0E1524] to-card border border-blue-500/30 p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400 mb-2">
                Currently Serving
              </span>
              <div className="text-6xl sm:text-7xl font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-teal-300 tracking-tight my-1">
                #{currentToken > 0 ? currentToken : '--'}
              </div>
              <span className="text-xs text-slate-400 font-medium">
                {currentToken > 0 ? "Inside Doctor's Cabin" : 'Preparing OPD Room'}
              </span>
            </div>

            {/* Your Assigned Token Card */}
            <div
              className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center border-2 transition-all shadow-xl ${
                isYourTurn
                  ? 'border-emerald-400 bg-gradient-to-b from-emerald-950/40 to-card shadow-2xl shadow-emerald-500/20 animate-pulse'
                  : 'border-blue-500/40 bg-gradient-to-b from-[#0F1B33] to-card'
              }`}
            >
              {isYourTurn && (
                <div className="absolute top-3 right-3 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </div>
              )}
              <span
                className={`text-xs font-mono font-bold uppercase tracking-wider mb-2 ${
                  isYourTurn ? 'text-emerald-300' : 'text-blue-300'
                }`}
              >
                Your Assigned Token
              </span>
              <div
                className={`text-6xl sm:text-7xl font-mono font-black tracking-tight my-1 ${
                  isYourTurn
                    ? 'text-emerald-400 drop-shadow-[0_0_20px_rgba(52,211,153,0.4)]'
                    : 'text-white'
                }`}
              >
                #{yourToken > 0 ? yourToken : '--'}
              </div>
              <span
                className={`text-xs font-bold ${
                  isYourTurn
                    ? 'text-emerald-300 uppercase tracking-wide'
                    : isTurnDone
                    ? 'text-slate-400'
                    : 'text-cyan-300'
                }`}
              >
                {isYourTurn
                  ? "IT'S YOUR TURN! PLEASE ENTER"
                  : isTurnDone
                  ? 'Consultation Completed'
                  : `${patientsAhead} Patient(s) Ahead of You`}
              </span>
            </div>
          </div>

          {/* Progress & Wait Time Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Patients Ahead Counter */}
            <div className="p-5 rounded-2xl bg-card border border-border flex items-center gap-4 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-accentBlue shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">
                  Patients Ahead
                </span>
                <h4 className="text-xl font-bold font-mono text-white mt-0.5">
                  {patientsAhead} {patientsAhead === 1 ? 'Patient' : 'Patients'}
                </h4>
                <span className="text-[10px] text-slate-500">In front of you in queue</span>
              </div>
            </div>

            {/* Estimated Wait Time */}
            <div className="p-5 rounded-2xl bg-card border border-border flex items-center gap-4 shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-teal-600/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-semibold">
                  Est. Wait Time
                </span>
                <h4 className="text-xl font-bold font-mono text-white mt-0.5">
                  {isYourTurn ? '0 mins (Now)' : isTurnDone ? 'Done' : `~${estimatedMinutes} mins`}
                </h4>
                <span className="text-[10px] text-slate-500">~12 min / consultation</span>
              </div>
            </div>

            {/* Session Progress Percentage */}
            <div className="p-5 rounded-2xl bg-card border border-border flex flex-col justify-between shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                  Queue Progress
                </span>
                <span className="text-xs font-mono font-bold text-accentBlue">
                  {progressPercent}%
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden my-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500">
                {isYourTurn
                  ? 'Your turn is now active!'
                  : isTurnDone
                  ? 'Queue completed for you'
                  : `${currentToken} of ${yourToken} tokens called`}
              </span>
            </div>
          </div>

          {/* Real-time Notification Banner */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border flex items-center gap-3.5 text-xs leading-relaxed transition-all ${
              isYourTurn
                ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200 animate-pulse shadow-lg shadow-emerald-500/10'
                : isPaused
                ? 'bg-amber-950/50 border-amber-500/40 text-amber-200'
                : isOpdClosed
                ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                : 'bg-blue-950/40 border-blue-500/30 text-blue-200'
            }`}
          >
            {isYourTurn ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : isPaused || isOpdClosed ? (
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
            ) : (
              <Activity className="w-5 h-5 text-blue-400 shrink-0" />
            )}
            <div className="flex-1">
              <span className="font-semibold block">
                {isYourTurn
                  ? "🔔 ATTENTION: It's your turn right now! Please report to Consultation Room 104 immediately."
                  : queue.notification || 'Consultation in progress. You will be notified as your token approaches.'}
              </span>
              <span className="text-[11px] opacity-80 mt-0.5 block">
                {isYourTurn
                  ? 'Please show this token screen to the nursing attendant at Room 104.'
                  : 'Keep this window open or unmute audio to receive audible chimes.'}
              </span>
            </div>
          </div>

          {/* Interactive Simulation Panel for Demo & Evaluation */}
          <div className="p-5 sm:p-6 rounded-2xl bg-card/80 border border-dashed border-blue-500/30 space-y-3 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
                  Live Queue Simulator (WebSocket Events Demonstration)
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Test real-time OPD token advancement and pauses
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Evaluate real-time WebSocket token progression without waiting for physical clinic calls. Click
              below to simulate the doctor advancing the queue, pausing consultations, or dispatching calls.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={advanceTokenSimulated}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md active:scale-95"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Call Next Token (+1)</span>
              </button>

              <button
                onClick={togglePauseSimulated}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all active:scale-95"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{isPaused ? 'Resume OPD' : 'Pause OPD'}</span>
              </button>

              <button
                onClick={simulateDoctorCall}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-bold transition-all active:scale-95"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Simulate Doctor Video Call</span>
              </button>

              <button
                onClick={handleManualRefresh}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cardHover border border-border text-slate-300 hover:text-white text-xs font-bold transition-all active:scale-95 ml-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset to Backend Telemetry</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Video Call Modal */}
      {callModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-card border border-blue-500/40 p-6 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center mx-auto animate-bounce">
              <PhoneCall className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                Incoming Doctor Consultation
              </span>
              <h3 className="text-lg font-bold text-white mt-1">{callModal.doctorName}</h3>
              <p className="text-xs text-slate-400 mt-1">{callModal.message}</p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  alert('Video consultation channel connected with Doctor Cabin.');
                  closeCallModal();
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
              >
                Accept Video
              </button>
              <button
                onClick={closeCallModal}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
