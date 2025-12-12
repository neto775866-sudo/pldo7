import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, DollarSign, Clock } from 'lucide-react';
import { WorkSession } from '../types';

interface TrackerProps {
  userId: string;
  onSaveSession: (session: WorkSession) => void;
}

const Tracker: React.FC<TrackerProps> = ({ userId, onSaveSession }) => {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [startTime, setStartTime] = useState<string | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [earnedAmount, setEarnedAmount] = useState('');
  
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = window.setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const handleStart = () => {
    if (!startTime) setStartTime(new Date().toISOString());
    setIsActive(true);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleStop = () => {
    setIsActive(false);
    setShowSaveModal(true);
  };

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!earnedAmount || !startTime) return;

    const endTime = new Date().toISOString();
    const session: WorkSession = {
      id: crypto.randomUUID(),
      userId,
      startTime,
      endTime,
      durationSeconds: seconds,
      amountEarned: parseFloat(earnedAmount),
      date: new Date().toISOString().split('T')[0]
    };

    onSaveSession(session);
    
    // Reset
    setSeconds(0);
    setStartTime(null);
    setEarnedAmount('');
    setShowSaveModal(false);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Timer Display */}
          <div className="flex flex-col items-center md:items-start">
            <h2 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1 flex items-center gap-2">
              <Clock size={16} className="text-yellow-500" />
              Tempo de Trabalho
            </h2>
            <div className={`text-5xl md:text-6xl font-mono font-bold tracking-tighter ${isActive ? 'text-white' : 'text-slate-500'}`}>
              {formatTime(seconds)}
            </div>
            <p className="text-slate-500 text-xs mt-2">
              {isActive ? 'Monitorando em tempo real...' : 'Pausado / Parado'}
            </p>
          </div>

          {/* Controls */}
          <div className="flex gap-4">
            {!isActive ? (
              <button
                onClick={handleStart}
                className="group relative flex flex-col items-center justify-center w-24 h-24 rounded-full bg-slate-900 border-2 border-green-600 text-green-500 hover:bg-green-600 hover:text-white transition-all duration-300 shadow-[0_0_20px_rgba(22,163,74,0.2)] hover:shadow-[0_0_30px_rgba(22,163,74,0.5)]"
              >
                <Play size={32} fill="currentColor" />
                <span className="text-xs font-bold mt-1 uppercase">Iniciar</span>
              </button>
            ) : (
              <button
                onClick={handlePause}
                className="group relative flex flex-col items-center justify-center w-24 h-24 rounded-full bg-slate-900 border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-slate-900 transition-all duration-300"
              >
                <Pause size={32} fill="currentColor" />
                <span className="text-xs font-bold mt-1 uppercase">Pausar</span>
              </button>
            )}

            <button
              onClick={handleStop}
              disabled={seconds === 0 && !startTime}
              className={`group relative flex flex-col items-center justify-center w-24 h-24 rounded-full border-2 transition-all duration-300 ${
                seconds === 0 && !startTime
                  ? 'border-slate-700 text-slate-700 cursor-not-allowed'
                  : 'bg-slate-900 border-red-600 text-red-600 hover:bg-red-600 hover:text-white shadow-[0_0_20px_rgba(220,38,38,0.2)] hover:shadow-[0_0_30px_rgba(220,38,38,0.5)]'
              }`}
            >
              <Square size={32} fill="currentColor" />
              <span className="text-xs font-bold mt-1 uppercase">Encerrar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Save Modal (Inline for better UX) */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-800 rounded-lg border-2 border-yellow-500 w-full max-w-md p-6 shadow-2xl relative">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-yellow-500">💰</span> Registrar Lucro
            </h3>
            <p className="text-slate-300 mb-6">
              Você trabalhou por <span className="font-bold text-white">{formatTime(seconds)}</span>.
              Quanto você faturou nesta sessão?
            </p>
            
            <form onSubmit={handleSave}>
              <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="text-slate-400" size={20} />
                </div>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  placeholder="0.00"
                  value={earnedAmount}
                  onChange={(e) => setEarnedAmount(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 text-white text-lg rounded-lg block pl-10 p-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 outline-none"
                />
              </div>
              
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-105"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tracker;