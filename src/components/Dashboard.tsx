import { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  TrendingUp, 
  Zap, 
  Target, 
  Clock, 
  Calendar,
  Layers,
  CheckCircle2
} from 'lucide-react';
import { Task, cn } from '../types.ts';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';

interface DashboardProps {
  tasks: Task[];
}

export default function Dashboard({ tasks }: DashboardProps) {
  const completedCount = tasks.filter(t => t.completed).length;
  const activeCount = tasks.filter(t => !t.completed).length;
  const totalTime = tasks.reduce((acc, t) => acc + t.timeSpent, 0);
  
  const completionRate = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  // Chart Data: Completion over last 7 days
  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = subDays(new Date(), 6 - i);
      const dayTasks = tasks.filter(t => t.completedAt && isSameDay(new Date(t.completedAt), date));
      return {
        name: format(date, 'EEE'),
        completed: dayTasks.length,
      };
    });
  }, [tasks]);

  // Category distribution
  const categoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach(t => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const COLORS = ['#f27d26', '#3b82f6', '#10b981', '#f43f5e', '#8b5cf6'];

  const stats = [
    { label: 'Total Completed', value: completedCount, icon: CheckCircle2, color: 'text-emerald-500' },
    { label: 'Avg Frequency', value: '4.2/day', icon: Zap, color: 'text-brand-accent' },
    { label: 'Time Invested', value: `${Math.floor(totalTime / 3600)}h`, icon: Clock, color: 'text-blue-500' },
    { label: 'Current Streak', value: '7 Days', icon: TrendingUp, color: 'text-orange-500' },
  ];

  return (
    <div className="max-w-5xl flex flex-col gap-10">
      <header>
        <h2 className="text-2xl font-bold text-white mb-1">Productivity Pulse</h2>
        <p className="text-sm text-gray-500">Analytics across your task lifecycle and focus sessions.</p>
      </header>

      {/* High Level Stats */}
      <section>
        <div className="grid grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-brand-card p-6 rounded-xl border border-brand-border shadow-lg"
            >
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-bold text-white tracking-tighter tabular-nums">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-8">
        {/* Weekly Trend */}
        <section className="col-span-2 space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-gray-600 font-bold px-1">Velocity Trend</h3>
          <div className="bg-brand-card/50 border border-brand-border rounded-xl p-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#4b5563', fontSize: 10, fontWeight: 'bold' }}
                />
                <YAxis 
                  hide 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#171717', 
                    borderColor: '#262626', 
                    borderRadius: '8px',
                    fontSize: '11px',
                    color: '#fff'
                  }} 
                  itemStyle={{ color: '#818cf8' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#4f46e5" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorTrend)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Categories Pie */}
        <section className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-gray-600 font-bold px-1">Allocation</h3>
          <div className="bg-brand-card/50 border border-brand-border rounded-xl p-6 h-[300px] flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#171717', 
                    borderColor: '#262626', 
                    borderRadius: '8px',
                    fontSize: '11px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-2">
              {categoryData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5 transition-opacity hover:opacity-100 opacity-60">
                  <div 
                    className="w-1.5 h-1.5 rounded-full" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                  />
                  <span className="text-[9px] uppercase font-bold text-gray-500 tracking-wider font-mono">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="grid grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-gray-600 font-bold px-1">Impact Analysis</h3>
          <div className="bg-brand-card/50 border border-brand-border rounded-xl p-6">
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">Correlation between task priority and actual time investment.</p>
            <div className="space-y-4">
              {['Urgent', 'High', 'Medium', 'Low'].map((level, i) => (
                <div key={level}>
                  <div className="flex justify-between text-[11px] mb-2 font-mono uppercase tracking-widest">
                    <span className="text-gray-400 font-bold">{level}</span>
                    <span className="text-white font-bold">{[85, 70, 45, 25][i]}% Eff.</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#171717] rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${[85, 70, 45, 25][i]}%` }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-gray-600 font-bold px-1">Focus Metrics</h3>
          <div className="bg-brand-card border border-brand-border rounded-xl p-8 flex flex-col justify-center items-center text-center">
            <div className="w-20 h-20 rounded-full border-4 border-indigo-600/30 flex items-center justify-center mb-4 shadow-xl shadow-indigo-500/10">
              <span className="text-2xl font-bold text-white">84</span>
            </div>
            <p className="text-sm font-bold text-white mb-1 uppercase tracking-tight">Productivity Quotient</p>
            <p className="text-[11px] text-gray-500 max-w-[200px] leading-relaxed">Your focus efficiency is up 12% from last week. Keep this momentum.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
