import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, CheckCircle2, ChevronRight, Timer, Coffee } from 'lucide-react';
import { Task, cn } from '../types.ts';

interface FocusModeProps {
  tasks: Task[];
  onUpdate: (task: Task) => void;
}

export default function FocusMode({ tasks, onUpdate }: FocusModeProps) {
  const [activeTaskId, setActiveTaskId] = useState<string | null>(tasks[0]?.id || null);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(timeLeft);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {});
      setIsActive(false);
      if (mode === 'work') {
        setMode('break');
        setTimeLeft(5 * 60);
      } else {
        setMode('work');
        setTimeLeft(25 * 60);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, mode]);

  // Handle time spent tracking separately to avoid dependency loops
  useEffect(() => {
    if (isActive && mode === 'work' && activeTaskId) {
      const diff = lastUpdateRef.current - timeLeft;
      if (diff >= 60) {
        const task = tasks.find(t => t.id === activeTaskId);
        if (task) {
          onUpdate({ ...task, timeSpent: task.timeSpent + 60 });
          lastUpdateRef.current = timeLeft;
        }
      }
    } else {
      lastUpdateRef.current = timeLeft;
    }
  }, [timeLeft, isActive, mode, activeTaskId]);

  const activeTask = tasks.find(t => t.id === activeTaskId);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progress = mode === 'work' 
    ? (1 - timeLeft / (25 * 60)) * 100 
    : (1 - timeLeft / (5 * 60)) * 100;

  return (
    <div className="max-w-xl mx-auto h-full flex flex-col items-center justify-center space-y-10">
      {/* Timer Display */}
      <section className="w-full">
        <h3 className="text-xs uppercase tracking-widest text-gray-600 font-bold mb-4 text-center">Deep Work Timer</h3>
        <div className="bg-brand-card rounded-2xl p-10 border border-brand-border text-center shadow-2xl relative overflow-hidden">
          {/* Subtle Progress Bar Background */}
          <div className="absolute bottom-0 left-0 h-1 bg-white/5 w-full">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-indigo-500 shadow-[0_0_12px_rgba(79,70,229,0.5)]" 
            />
          </div>

          <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">
            {mode === 'work' ? 'Pomodoro Session' : 'Rest Interface'}
          </p>
          <p className="text-6xl font-mono text-white font-bold tracking-tighter mb-8 tabular-nums">
            {formatTime(timeLeft)}
          </p>
          
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => setIsActive(!isActive)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-8 py-3 rounded-full transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
            >
              {isActive ? 'Pause Session' : 'Start Focus'}
            </button>
            <button 
              onClick={() => {
                setMode('work');
                setTimeLeft(25 * 60);
                setIsActive(false);
              }}
              className="border border-brand-border text-gray-400 text-xs font-bold px-6 py-3 rounded-full hover:bg-white/5 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Task Selector */}
      <div className="w-full space-y-4">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-600">Active Context</h2>
        </div>
        
        <div className="bg-brand-card border border-brand-border rounded-xl p-4 flex items-center justify-between group hover:border-indigo-500/30 transition-colors">
          {activeTask ? (
            <>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-brand-bg border border-brand-border flex items-center justify-center text-indigo-400">
                  <Timer size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{activeTask.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-gray-500 uppercase font-mono tracking-wider">Invested: {Math.floor(activeTask.timeSpent / 60)}m</span>
                    <span className="w-1 h-1 rounded-full bg-gray-700" />
                    <span className="text-[10px] text-indigo-400 uppercase font-bold">{activeTask.category}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center w-full py-2 text-sm text-gray-600">Select a workflow focus from the list below.</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2">
          {tasks.filter(t => t.id !== activeTaskId).map(task => (
            <button
              key={task.id}
              onClick={() => {
                setActiveTaskId(task.id);
                setIsActive(false);
                setTimeLeft(25 * 60);
              }}
              className="p-4 bg-brand-card/50 border border-brand-border rounded-xl text-left hover:border-indigo-500/30 transition-all group"
            >
              <h4 className="text-xs font-semibold text-gray-400 group-hover:text-white truncate transition-colors">{task.title}</h4>
              <span className="text-[9px] uppercase tracking-widest text-gray-600 mt-1 block">{task.category}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
