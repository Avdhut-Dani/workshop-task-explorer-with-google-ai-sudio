import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  CheckCircle2, 
  Timer, 
  Plus, 
  Search, 
  Bell, 
  Settings,
  BrainCircuit,
  Sidebar as SidebarIcon,
  ChevronRight,
  Filter,
  LogOut,
  User as UserIcon,
  Globe
} from 'lucide-react';
import { Task, Project, UserProfile, cn } from './types.ts';
import { StorageService } from './services/storage.ts';
import Sidebar from './components/Sidebar.tsx';
import TaskList from './components/TaskList.tsx';
import FocusMode from './components/FocusMode.tsx';
import Dashboard from './components/Dashboard.tsx';
import AICoach from './components/AICoach.tsx';
import { useAuth } from './hooks/useAuth';
import { CollaborationService } from './lib/collaboration';

type View = 'tasks' | 'focus' | 'dashboard' | 'ai';

export default function App() {
  const { user, profile, loading, login, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<View>('tasks');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [projectMembers, setProjectMembers] = useState<UserProfile[]>([]);

  // Subscribe to Projects
  useEffect(() => {
    if (!user) {
      setProjects([]);
      setSelectedProjectId(null);
      return;
    }

    const unsub = CollaborationService.subscribeToProjects(user.uid, (pList) => {
      setProjects(pList);
      if (pList.length > 0 && !selectedProjectId) {
        setSelectedProjectId(pList[0].id);
      }
    });

    return () => unsub();
  }, [user]);

  // Fetch Member Profiles
  useEffect(() => {
    if (!selectedProjectId || projects.length === 0) {
      setProjectMembers([]);
      return;
    }
    const project = projects.find(p => p.id === selectedProjectId);
    if (!project) return;

    const fetchMembers = async () => {
      const members: UserProfile[] = [];
      for (const uid of project.memberIds) {
        const snap = await CollaborationService.getProfile(uid);
        if (snap.exists()) {
          members.push({ ...snap.data(), uid } as UserProfile);
        }
      }
      setProjectMembers(members);
    };

    fetchMembers();
  }, [selectedProjectId, projects]);

  // Subscribe to Tasks
  useEffect(() => {
    if (!selectedProjectId) {
      setTasks([]);
      return;
    }

    const unsub = CollaborationService.subscribeToTasks(selectedProjectId, (tList) => {
      setTasks(tList);
    });

    return () => unsub();
  }, [selectedProjectId]);

  // Sync data to local storage for offline fallback
  useEffect(() => {
    if (tasks.length > 0) {
      StorageService.saveTasks(tasks);
    }
  }, [tasks]);

  const addTask = async (task: Task) => {
    if (!selectedProjectId || !user) {
      // Local addition for non-logged users
      setTasks(prev => [task, ...prev]);
      return;
    }
    await CollaborationService.createTask(selectedProjectId, {
      ...task,
      projectId: selectedProjectId,
      creatorId: user.uid
    });
  };

  const updateTask = async (updatedTask: Task) => {
    if (!selectedProjectId) {
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
      return;
    }
    await CollaborationService.updateTask(selectedProjectId, updatedTask.id, updatedTask);
  };

  const createInitialProject = async () => {
    if (!user) return;
    await CollaborationService.createProject({
      name: 'Personal Space',
      ownerId: user.uid,
      memberIds: [user.uid],
      createdAt: new Date().toISOString()
    });
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [tasks, selectedCategory, searchQuery]);

  return (
    <div className="flex h-screen w-full bg-brand-bg text-gray-200 overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        activeView={currentView} 
        onViewChange={setCurrentView}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        tasks={tasks}
        projects={projects}
        selectedProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Header */}
        <header className="h-16 border-b border-brand-border flex items-center justify-between px-8 bg-brand-bg sticky top-0 z-10">
          <div className="flex items-center gap-4 w-1/2">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-gray-500"
            >
              <SidebarIcon size={20} />
            </button>
            <div className="relative w-full flex items-center gap-3">
              <Search className="text-gray-500" size={18} />
              <input 
                type="text" 
                placeholder="Quick find tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none text-sm w-full outline-none text-gray-400 placeholder:text-gray-600 focus:ring-0"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            {!user ? (
              <button 
                onClick={login}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-bold transition-all shadow-lg active:scale-95"
              >
                <Globe size={14} />
                Go Online
              </button>
            ) : (
              <div className="flex items-center gap-4">
                {projects.length === 0 && (
                  <button 
                    onClick={createInitialProject}
                    className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest hover:text-indigo-300"
                  >
                    + Setup Cloud Sync
                  </button>
                )}
                <div className="flex items-center gap-3 pr-4 border-r border-brand-border h-8">
                  <div className="text-right">
                    <p className="text-[10px] text-white font-bold leading-none">{profile?.displayName}</p>
                    <p className="text-[8px] text-gray-500 font-mono uppercase tracking-tighter">Sync Active</p>
                  </div>
                  {profile?.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="User" className="w-8 h-8 rounded-full border border-indigo-500/30" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-600/30 flex items-center justify-center text-indigo-400">
                      <UserIcon size={14} />
                    </div>
                  )}
                  <button onClick={logout} className="p-1.5 hover:bg-white/5 rounded text-gray-500 hover:text-red-400 transition-colors">
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            )}
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-500 hover:text-white transition-colors relative">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border-2 border-brand-bg"></span>
              </button>
              <button 
                onClick={() => setCurrentView('tasks')}
                className="bg-white text-black text-xs font-bold px-4 py-2 rounded-md hover:bg-gray-200 transition-colors"
              >
                + New Task
              </button>
            </div>
          </div>
        </header>

        {/* View Container */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView + selectedCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {currentView === 'tasks' && (
                <TaskList 
                  tasks={filteredTasks} 
                  onUpdate={updateTask} 
                  onDelete={deleteTask}
                  onAdd={addTask}
                  members={projectMembers}
                />
              )}
              {currentView === 'focus' && (
                <FocusMode tasks={tasks.filter(t => !t.completed)} onUpdate={updateTask} />
              )}
              {currentView === 'dashboard' && (
                <Dashboard tasks={tasks} />
              )}
              {currentView === 'ai' && (
                <AICoach tasks={tasks} onUpdate={updateTask} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
