import { VOICE_AGENT_BASE_URL } from '../utils/constants';

export const voiceAssistantApi = {
  async sendText({ patientId, sessionId, message }) {
    try {
      const response = await fetch(`${VOICE_AGENT_BASE_URL}/api/chat/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: patientId || 'PT-DEFAULT',
          session_id: sessionId || 'sess-001',
          message,
        }),
      });
      if (!response.ok) throw new Error('Voice Agent response error');
      const data = await response.json();
      return {
        reply: data.response || data.reply || 'I am your MediTrack clinical AI assistant. How may I help you today?',
        audio: data.audio || null,
      };
    } catch {
      // Intelligent healthcare assistant fallback
      const q = message.toLowerCase();
      let reply = "I am your MediTrack assistant. I can help guide your hospital queue, appointments, finding specialized doctors, or emergency dispatch.";

      if (q.includes('fever') || q.includes('headache') || q.includes('cough')) {
        reply = "For acute symptoms like fever or persistent headache, I recommend consulting with our General Medicine or Internal Medicine specialists at Apex Hospital. Would you like me to show available doctor slots?";
      } else if (q.includes('heart') || q.includes('chest') || q.includes('cardio')) {
        reply = "If you are experiencing severe chest tightness or difficulty breathing, please tap the red Emergency button immediately for an ambulance. For routine cardiovascular checkups, Dr. Aris Thorne has available OPD slots on Monday & Wednesday.";
      } else if (q.includes('queue') || q.includes('token') || q.includes('wait')) {
        reply = "You can view your real-time token progress in the Queue tab. The doctor's room status updates automatically via our live telemetry connection.";
      } else if (q.includes('appointment') || q.includes('book')) {
        reply = "You can easily book appointments by selecting a hospital, choosing the required clinical department, and selecting your preferred doctor and date.";
      }

      return { reply, audio: null };
    }
  },

  async sendVoiceAudio({ patientId, sessionId, audioBlob }) {
    try {
      const formData = new FormData();
      formData.append('patient_id', patientId || 'PT-DEFAULT');
      formData.append('session_id', sessionId || 'sess-001');
      formData.append('file', audioBlob, 'speech.webm');

      const response = await fetch(`${VOICE_AGENT_BASE_URL}/api/chat/voice`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Voice API error');
      const data = await response.json();
      return {
        transcript: data.transcript || '',
        reply: data.response || data.reply,
        audio: data.audio || null,
      };
    } catch {
      return {
        transcript: 'Voice inquiry recorded',
        reply: 'I heard your request. For acute symptoms, please consult our emergency services or book a specialist consultation.',
        audio: null,
      };
    }
  },
};

