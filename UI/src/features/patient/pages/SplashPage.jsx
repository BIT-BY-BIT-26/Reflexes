import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export default function SplashPage() {
  const navigate = useNavigate();
  const { tryAutoLogin, isLoggedIn, loginDemoUser } = useAuthStore();

  useEffect(() => {
    const timer = setTimeout(async () => {
      const logged = await tryAutoLogin();
      if (logged) {
        navigate('/');
      } else {
        navigate('/login');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate, tryAutoLogin]);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="w-24 h-24 rounded-3xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-primaryBlue mb-6 shadow-2xl shadow-blue-500/20 animate-bounce">
        <HeartPulse className="w-12 h-12 text-accentBlue" />
      </div>

      <h1 className="text-3xl font-display font-extrabold text-white tracking-tight">
        Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-300">MediTrack</span>
      </h1>
      <p className="text-sm text-slate-400 mt-2 max-w-sm">
        Your smart hospital queue management and patient healthcare companion
      </p>

      <div className="mt-8 flex items-center gap-2 text-xs font-mono text-blue-400">
        <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
        <span>Initializing clinical telemetry...</span>
      </div>

      <div className="mt-8">
        <button
          onClick={() => {
            loginDemoUser();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 text-xs font-bold transition-all"
        >
          <span>Instant Demo Launch</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

