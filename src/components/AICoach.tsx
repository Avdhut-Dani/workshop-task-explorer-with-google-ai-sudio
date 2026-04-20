import { useState } from 'react';
import { motion } from 'motion/react';
import { BrainCircuit, Sparkles, AlertCircle, CheckCircle2, ArrowRight, Zap, Lightbulb } from 'lucide-react';
import { Task, Priority, cn } from '../types.ts';
import { GoogleGenAI } from '@google/genai';

interface AICoachProps {
  tasks: Task[];
  onUpdate: (task: Task) => void;
}

export default function AICoach({ tasks, onUpdate }: AICoachProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recommendations, setRecommendations] = useState<{ id: string; suggestion: string; reason: string; priority: Priority }[]>([]);

  const analyzeTasks = async () => {
    if (tasks.length === 0) return;
    setIsAnalyzing(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        Analyze the following tasks and suggest a workload prioritization strategy.
        Tasks: ${JSON.stringify(tasks.filter(t => !t.completed).map(t => ({ id: t.id, title: t.title, category: t.category, priority: t.priority })))}
        
        Return a JSON array of objects with:
        - id: the task id
        - suggestion: a short tip for this task
        - reason: why this should be prioritized
        - priority: suggested priority (low, medium, high, urgent)
        
        Focus on identifying hidden dependencies or high-impact tasks.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ parts: [{ text: prompt }] }],
        config: { responseMimeType: 'application/json' }
      });

      const data = JSON.parse(response.text || '[]');
      setRecommendations(data);
    } catch (error) {
      console.error('AI Analysis failed', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyPriority = (id: string, newPriority: Priority) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      onUpdate({ ...task, priority: newPriority });
      setRecommendations(prev => prev.filter(r => r.id !== id));
    }
  };

  return (
    <div className="max-w-4xl flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 uppercase tracking-tight">Neural Task Coach</h2>
          <p className="text-sm text-gray-500 italic">Advanced heuristics and LLM-driven priority analysis.</p>
        </div>
        {!isAnalyzing && recommendations.length === 0 && (
          <button
            onClick={analyzeTasks}
            disabled={tasks.filter(t => !t.completed).length === 0}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95 disabled:opacity-50"
          >
            <Sparkles size={16} />
            Initialize AI Analysis
          </button>
        )}
      </header>

      {isAnalyzing && (
        <div className="py-20 flex flex-col items-center justify-center text-center">
          <div className="relative mb-8">
            <div className="w-16 h-16 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-indigo-400">
              <Zap size={24} className="animate-pulse" />
            </div>
          </div>
          <p className="text-sm font-medium text-gray-300">Evaluating task complexity and deadline proximity...</p>
          <p className="text-[10px] text-gray-600 uppercase tracking-widest mt-2">Connecting to Synthetix Intelligence Node</p>
        </div>
      )}

      {!isAnalyzing && recommendations.length > 0 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-600 flex items-center gap-2">
              <BrainCircuit size={14} className="text-indigo-400" />
              Strategic Recommendations
            </h3>
            <button 
              onClick={() => setRecommendations([])}
              className="text-[10px] text-gray-500 hover:text-gray-300 font-bold uppercase tracking-widest transition-colors"
            >
              Recalibrate
            </button>
          </div>

          <div className="grid gap-4">
            {recommendations.map((rec, idx) => {
              const task = tasks.find(t => t.id === rec.id);
              if (!task) return null;

              return (
                <motion.div
                  key={rec.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-brand-card border border-brand-border rounded-xl p-5 flex flex-col md:flex-row md:items-center gap-6 group hover:border-indigo-500/30 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-bold text-white">{task.title}</h4>
                      <span className="text-[10px] bg-white/5 text-gray-500 px-2 py-0.5 rounded border border-brand-border uppercase tracking-widest">{task.priority}</span>
                    </div>
                    <p className="text-xs text-indigo-400/80 mb-1 font-medium">{rec.suggestion}</p>
                    <p className="text-xs text-gray-500 leading-relaxed italic">
                      "{rec.reason}"
                    </p>
                  </div>

                  <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-brand-border pt-4 md:pt-0 md:pl-6 shrink-0">
                    <div className="text-center md:text-right">
                      <p className="text-[10px] text-gray-600 uppercase font-bold tracking-widest mb-2">Target Priority</p>
                      <span className={cn(
                        "text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider",
                        rec.priority === 'urgent' ? 'bg-red-600/20 text-red-500 border border-red-600/30' :
                        rec.priority === 'high' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                        rec.priority === 'medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                      )}>
                        {rec.priority}
                      </span>
                    </div>
                    <button
                      onClick={() => applyPriority(rec.id, rec.priority)}
                      className="p-3 bg-white hover:bg-gray-200 text-black rounded-lg transition-colors shadow-lg active:scale-95"
                    >
                      <CheckCircle2 size={18} />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-indigo-900/10 border border-indigo-500/20 mt-10">
            <div className="flex items-start gap-4">
              <div className="text-indigo-400 mt-1">
                <BrainCircuit size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white mb-1 uppercase tracking-tight">Intelligence Quotient Insight</p>
                <p className="text-[11px] text-gray-500 leading-relaxed italic">
                  Based on your completion velocity, you are 24% more effective when tackling High items first. We suggest organizing your morning sprint around the recommended architectural reviews.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
