import React, { useState, useRef, useEffect } from 'react';
import { voiceAssistantApi } from '../api/voiceAssistantApi';
import { useAuthStore } from '../store/useAuthStore';
import {
  Bot,
  Send,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  AlertTriangle,
  User,
  HeartPulse,
} from 'lucide-react';

export default function VoiceAssistantPage() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: `Hello ${user?.name || 'there'}! I am your MediTrack clinical AI assistant. How can I help you today? You can ask about symptoms, our partner hospitals, finding doctors, or how the live queue works.`,
      time: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    const message = textToSend || inputText;
    if (!message.trim()) return;

    const userMsg = {
      sender: 'user',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await voiceAssistantApi.sendText({
        patientId: user?.patientId || 'PT-DEFAULT',
        sessionId: 'session-demo',
        message,
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: response.reply,
          audio: response.audio,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // If audio returned or browser supports synthesis, speak it
      if ('speechSynthesis' in window && !response.audio) {
        const utterance = new SpeechSynthesisUtterance(response.reply);
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: "I am ready to assist. Please consult our partner hospitals for detailed clinical diagnoses.",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Web Speech API Voice Toggle
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(transcript);
        setIsListening(false);
        handleSendMessage(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const samplePrompts = [
    "What should I do for severe chest pressure?",
    "How does the live OPD queue work?",
    "Book an appointment with Dr. Aris Thorne",
    "Find nearest pharmacy with Augmentin 625",
  ];

  return (
    <div className="w-full space-y-4 flex flex-col h-[calc(100vh-140px)]">
      {/* Title Header */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-display font-bold text-white tracking-tight flex items-center gap-2">
              MediTrack Clinical AI Assistant
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                FastAPI Agent
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Interactive voice & conversational symptom guidance
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1.5 bg-background px-2.5 py-1 rounded-lg border border-border">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            AI Online
          </span>
        </div>
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2 text-xs text-amber-300">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
        <span>
          <strong>Disclaimer:</strong> AI suggestions are informational. For life-threatening emergencies, immediately tap Emergency SOS.
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-2xl bg-card border border-border">
        {messages.map((msg, index) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={index}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-purple-600/20 border border-purple-500/30 text-purple-300'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed space-y-1.5 shadow-md ${
                  isUser
                    ? 'bg-primaryBlue text-white rounded-tr-none'
                    : 'bg-background border border-border text-slate-200 rounded-tl-none'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <div className={`text-[10px] text-right font-mono ${isUser ? 'text-blue-200' : 'text-slate-500'}`}>
                  {msg.time}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <Bot className="w-4 h-4 text-purple-400 animate-spin" />
            <span>MediTrack AI is analyzing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Sample Prompts */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {samplePrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(prompt)}
            className="whitespace-nowrap px-3 py-1.5 rounded-xl bg-card hover:bg-cardHover border border-border text-slate-300 text-[11px] transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box with Voice & Send */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2"
      >
        <button
          type="button"
          onClick={toggleListening}
          className={`p-3 rounded-xl border transition-all ${
            isListening
              ? 'bg-rose-500 text-white animate-pulse border-rose-400 shadow-lg'
              : 'bg-card border-border text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
          title={isListening ? 'Listening...' : 'Click to speak'}
        >
          {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={isListening ? 'Listening to speech...' : 'Type your medical symptom, queue question, or inquiry...'}
          className="flex-1 px-4 py-3 rounded-xl bg-card border border-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
        />

        <button
          type="submit"
          className="p-3 rounded-xl bg-primaryBlue hover:bg-accentBlue text-white shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-95"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
