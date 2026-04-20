import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  LayoutDashboard, 
  Timer, 
  BrainCircuit, 
  Layers, 
  Settings,
  Plus,
  ChevronRight,
  TrendingUp,
  Circle,
  UserPlus,
  Mail
} from 'lucide-react';
import { Task, Project, CATEGORIES, cn } from '../types.ts';
import { CollaborationService } from '../lib/collaboration';
import { useState } from 'react';

interface SidebarProps {
  isOpen: boolean;
  activeView: string;
  onViewChange: (view: any) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  tasks: Task[];
  projects: Project[];
  selectedProjectId: string | null;
  onProjectChange: (projectId: string) => void;
}

export default function Sidebar({ 
  isOpen, 
  activeView, 
  onViewChange, 
  selectedCategory, 
  onCategoryChange,
  tasks,
  projects,
  selectedProjectId,
  onProjectChange
}: SidebarProps) {
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);

  const handleInvite = async (projectId: string) => {
    if (!inviteEmail.trim()) return;
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    try {
      const targetUser = await CollaborationService.getUserByEmail(inviteEmail.trim());
      if (targetUser) {
        if (!project.memberIds.includes(targetUser.uid)) {
          await CollaborationService.updateProject(projectId, {
            memberIds: [...project.memberIds, targetUser.uid]
          });
          alert('User invited successfully!');
        } else {
          alert('User is already a member.');
        }
      } else {
        alert('User not found.');
      }
      setInviteEmail('');
      setIsInviting(false);
    } catch (error) {
      console.error('Invite failed', error);
    }
  };
  const navItems = [
    { id: 'tasks', label: 'My Tasks', icon: CheckCircle2 },
    { id: 'focus', label: 'Focus Mode', icon: Timer },
    { id: 'dashboard', label: 'Analytics', icon: TrendingUp },
    { id: 'ai', label: 'AI Coach', icon: BrainCircuit },
  ];

  const categories = ['All', ...CATEGORIES];

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isOpen ? 260 : 0, opacity: isOpen ? 1 : 0 }}
      className="h-full border-r border-brand-border bg-brand-bg flex flex-col flex-shrink-0 transition-colors"
    >
      <div className="p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Layers size={18} />
          </div>
          <span className="text-xl font-bold tracking-tight text-white uppercase">Synthetix</span>
        </div>

        <nav className="space-y-1 mb-10">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all group",
                activeView === item.id 
                  ? "bg-white/5 text-white font-medium shadow-sm" 
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} className={cn(
                  "transition-colors opacity-80",
                  activeView === item.id ? "text-indigo-400" : "text-gray-500 group-hover:text-gray-300"
                )} />
                <span>{item.label}</span>
              </div>
            </button>
          ))}
        </nav>

        {projects.length > 0 && (
          <div className="mb-8">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4 flex items-center justify-between">
              Projects
              <button 
                className="hover:text-indigo-400 transition-colors"
                title="New Project"
              >
                <Plus size={12} />
              </button>
            </p>
            <div className="space-y-1 px-1">
              {projects.map((proj) => (
                <div key={proj.id} className="space-y-1">
                  <button
                    onClick={() => onProjectChange(proj.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-2 py-1.5 rounded-md text-left transition-all",
                      selectedProjectId === proj.id 
                        ? "text-white bg-indigo-600/10 border border-indigo-500/20" 
                        : "text-gray-500 hover:text-gray-300 hover:bg-white/5 border border-transparent"
                    )}
                  >
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full shrink-0",
                      selectedProjectId === proj.id ? "bg-indigo-400" : "bg-gray-700"
                    )} />
                    <span className="text-xs truncate font-medium flex-1">{proj.name}</span>
                    {selectedProjectId === proj.id && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsInviting(!isInviting);
                        }}
                        className="text-gray-600 hover:text-indigo-400"
                      >
                        <UserPlus size={12} />
                      </button>
                    )}
                  </button>

                  {isInviting && selectedProjectId === proj.id && (
                    <div className="px-2 py-2 bg-white/5 rounded-md border border-brand-border/50 animate-in fade-in slide-in-from-top-2">
                      <div className="relative">
                        <input 
                          autoFocus
                          type="email"
                          placeholder="Team email..."
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleInvite(proj.id)}
                          className="w-full bg-black/20 border border-brand-border rounded px-2 py-1 text-[10px] text-white focus:outline-none focus:border-indigo-500/50"
                        />
                        <button 
                          onClick={() => handleInvite(proj.id)}
                          className="absolute right-1 top-1 text-indigo-400 hover:text-indigo-300"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-8">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4">Categories</p>
          <div className="space-y-1">
            {categories.map((category) => {
              const count = category === 'All' 
                ? tasks.filter(t => !t.completed).length 
                : tasks.filter(t => t.category === category && !t.completed).length;

              return (
                <button
                  key={category}
                  onClick={() => {
                    onViewChange('tasks');
                    onCategoryChange(category);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-all group",
                    selectedCategory === category && activeView === 'tasks'
                      ? "text-white bg-white/5" 
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      category === 'Work' ? "bg-blue-500" :
                      category === 'Personal' ? "bg-orange-500" :
                      category === 'Health' ? "bg-emerald-500" :
                      category === 'Learning' ? "bg-indigo-500" : "bg-gray-600"
                    )} />
                    <span className="text-sm">{category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-auto p-6">
        <div className="p-4 bg-gradient-to-br from-indigo-600/20 to-transparent border border-indigo-500/30 rounded-xl">
          <p className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider mb-1">Pro Streak</p>
          <p className="text-2xl font-bold text-white">12 Days</p>
          <div className="w-full h-1 bg-white/10 rounded-full mt-3 overflow-hidden">
            <div className="w-3/4 h-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.5)]"></div>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
