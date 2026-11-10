import { create } from 'zustand';
import { queueApi } from '../api/queueApi';
import { socketService } from '../sockets/socketService';
import { MOCK_ACTIVE_QUEUE } from '../api/mockData';

const speakAnnouncement = (text) => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Audio autoplay restrictions or speech synthesis unsupported
    }
  }
};

export const useQueueStore = create((set, get) => ({
  queue: null,
  loading: false,
  error: null,
  audioEnabled: true,
  isSimulated: false,
  callModal: null, // { doctorName, message }
  socketListenersInitialized: false,

  // Load Real Queue from Backend
  loadQueue: async () => {
    set({ loading: true, error: null });
    try {
      const data = await queueApi.getActiveQueue();

      if (data && data.hasActiveQueue) {
        const currentToken = data.currentToken ?? 0;
        const yourToken = data.yourToken ?? 0;
        const patientsAhead = Math.max(0, yourToken - currentToken);
        const isTurn = currentToken === yourToken && yourToken > 0;
        const isTurnDone = currentToken > yourToken && yourToken > 0;

        let notification = 'Consultation session in progress.';
        if (data.isOpdClosed) {
          notification = 'OPD Consultation has closed for today.';
        } else if (data.isPaused) {
          notification = 'OPD Consultation has been paused by the doctor.';
        } else if (isTurn) {
          notification = "It's your turn! Please proceed to the doctor's cabin.";
        } else if (isTurnDone) {
          notification = 'Your consultation for today is completed.';
        } else if (currentToken === 0) {
          notification = 'Doctor will start calling tokens shortly. Please stay nearby.';
        } else {
          notification = `Doctor is consulting token #${currentToken}. ${patientsAhead} patient(s) ahead of you.`;
        }

        const formatted = {
          ...data,
          currentToken,
          yourToken,
          patientsAhead,
          notification,
        };

        set({ queue: formatted, loading: false, isSimulated: false });

        // Connect socket & join doctor's broadcast room
        socketService.connect();
        if (data.doctorId) {
          socketService.joinDoctor(data.doctorId);
        }
      } else {
        set({
          queue: { hasActiveQueue: false },
          loading: false,
          isSimulated: false,
        });
        socketService.connect();
      }

      get().initSocketListeners();
    } catch (err) {
      console.warn('Queue store fetch error:', err.message);
      set({
        queue: { hasActiveQueue: false },
        loading: false,
        isSimulated: false,
      });
      get().initSocketListeners();
    }
  },

  // Attach socket listeners once
  initSocketListeners: () => {
    if (get().socketListenersInitialized) return;

    socketService.on('queueUpdated', (data) => {
      const token = data?.currentToken;
      if (token !== undefined) {
        get().updateCurrentToken(token);
      }
    });

    socketService.on('opdPaused', () => {
      get().pauseQueue();
    });

    socketService.on('opdResumed', (data) => {
      const token = data?.currentToken;
      get().resumeQueue(token);
    });

    socketService.on('opdStopped', () => {
      get().stopQueue();
    });

    socketService.on('APPOINTMENT_CONFIRMED', () => {
      // When doctor confirms appointment, reload live queue
      get().loadQueue();
    });

    socketService.on('APPOINTMENT_COMPLETED', () => {
      get().loadQueue();
    });

    socketService.on('incoming-call', (payload) => {
      set({
        callModal: {
          doctorName: payload.callerName || 'Doctor Cabin',
          message: 'Incoming Telehealth Video Consultation Request',
        },
      });
    });

    set({ socketListenersInitialized: true });
  },

  // Update current token from WebSocket
  updateCurrentToken: (currentToken) => {
    set((state) => {
      if (!state.queue || !state.queue.hasActiveQueue) return state;

      const yourToken = state.queue.yourToken || 0;
      const patientsAhead = Math.max(0, yourToken - currentToken);
      const isTurn = currentToken === yourToken && yourToken > 0;
      const isTurnDone = currentToken > yourToken && yourToken > 0;

      let notification = `Consultation ongoing. ${patientsAhead} patient(s) ahead of you.`;
      if (isTurn) {
        notification = "It's your turn! Please proceed to the doctor's cabin.";
        if (state.audioEnabled) {
          speakAnnouncement(`Attention! Token number ${yourToken}, please proceed to the doctor's consultation room.`);
        }
      } else if (isTurnDone) {
        notification = 'Your turn is completed. Consultation finished.';
      } else if (currentToken === 0) {
        notification = 'Consultations not yet started.';
      }

      return {
        queue: {
          ...state.queue,
          currentToken,
          patientsAhead,
          isPaused: false,
          isOpdClosed: false,
          notification,
        },
      };
    });
  },

  pauseQueue: () => {
    set((state) => {
      if (!state.queue) return state;
      return {
        queue: {
          ...state.queue,
          isPaused: true,
          notification: 'Doctor has temporarily paused the OPD consultation.',
        },
      };
    });
  },

  resumeQueue: (currentToken) => {
    set((state) => {
      if (!state.queue) return state;
      const effectiveToken = currentToken !== undefined ? currentToken : state.queue.currentToken;
      const yourToken = state.queue.yourToken || 0;
      const patientsAhead = Math.max(0, yourToken - effectiveToken);

      return {
        queue: {
          ...state.queue,
          currentToken: effectiveToken,
          patientsAhead,
          isPaused: false,
          notification: 'OPD Consultation has resumed.',
        },
      };
    });
  },

  stopQueue: () => {
    set((state) => {
      if (!state.queue) return state;
      return {
        queue: {
          ...state.queue,
          isPaused: false,
          isOpdClosed: true,
          notification: 'OPD Consultation for today has completed / stopped.',
        },
      };
    });
  },

  toggleAudio: () => {
    set((state) => ({ audioEnabled: !state.audioEnabled }));
  },

  closeCallModal: () => {
    set({ callModal: null });
  },

  // ----------------------------------------------------
  // Interactive Simulation Controls for Demo & Evaluation
  // ----------------------------------------------------
  loadSimulatedQueue: () => {
    set({
      queue: {
        ...MOCK_ACTIVE_QUEUE,
        hasActiveQueue: true,
      },
      isSimulated: true,
      loading: false,
    });
  },

  advanceTokenSimulated: () => {
    const q = get().queue;
    if (!q || !q.hasActiveQueue) return;
    const nextToken = (q.currentToken || 0) + 1;
    get().updateCurrentToken(nextToken);
  },

  togglePauseSimulated: () => {
    const q = get().queue;
    if (!q || !q.hasActiveQueue) return;
    if (q.isPaused) {
      get().resumeQueue(q.currentToken);
    } else {
      get().pauseQueue();
    }
  },

  simulateDoctorCall: () => {
    const q = get().queue;
    set({
      callModal: {
        doctorName: q?.doctorName || 'Dr. Ramesh Sharma',
        message: 'Dr. Ramesh Sharma is calling you for OPD Video Consultation (Room 104)',
      },
    });
  },
}));
