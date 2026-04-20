import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Filter, 
  SortDesc, 
  Calendar as CalendarIcon,
  CheckCircle2 
} from 'lucide-react';
import { Task, Priority, CATEGORIES, PRIORITY_LEVELS, cn, UserProfile } from '../types.ts';
import TaskItem from './TaskItem.tsx';
import { v4 as uuidv4 } from 'uuid';

interface TaskListProps {
  tasks: Task[];
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onAdd: (task: Task) => void;
  members: UserProfile[];
}

export default function TaskList({ tasks, onUpdate, onDelete, onAdd, members }: TaskListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Work');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: uuidv4(),
      projectId: '', // Handled by App.tsx/Firestore
      title: newTaskTitle,
      description: '',
      completed: false,
      priority: newTaskPriority,
      category: newTaskCategory,
      subtasks: [],
      timeSpent: 0,
      createdAt: new Date().toISOString(),
      creatorId: '', // Handled by App.tsx/Firestore
    };
    
    onAdd(newTask);
    setNewTaskTitle('');
    setIsAdding(false);
  };

  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="max-w-4xl flex flex-col gap-8">
      {/* Search/Stats Header placeholder */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Workflow Overview</h2>
        <p className="text-sm text-gray-500">Managing {activeTasks.length} active items across your categories.</p>
      </div>
      
      {/* Create Task Input */}
      <div className={cn(
        "bg-brand-card border border-brand-border rounded-xl p-4 transition-all duration-300",
        isAdding ? "ring-2 ring-indigo-500/20 shadow-2xl" : ""
      )}>
        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center gap-3 text-gray-500 hover:text-gray-300 transition-colors py-1 px-1"
          >
            <div className="w-6 h-6 rounded-md border-2 border-gray-600/30 flex items-center justify-center">
              <Plus size={14} />
            </div>
            <span className="text-sm font-medium italic">Quick add task (CMD+N)</span>
          </button>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <input 
              autoFocus
              type="text" 
              placeholder="What needs to be done?"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
              className="w-full bg-transparent text-lg font-medium focus:outline-none placeholder:text-gray-700"
            />
            <div className="flex items-center justify-between pt-4 border-t border-brand-border">
              <div className="flex items-center gap-2">
                <select 
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value)}
                  className="bg-brand-bg border border-brand-border rounded-md px-3 py-1 text-[11px] font-bold text-gray-400 focus:outline-none uppercase tracking-wider"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select 
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                  className="bg-brand-bg border border-brand-border rounded-md px-3 py-1 text-[11px] font-bold text-gray-400 focus:outline-none uppercase tracking-wider"
                >
                  {PRIORITY_LEVELS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 rounded-md text-xs font-bold text-gray-500 hover:text-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddTask}
                  className="px-4 py-2 bg-white text-black rounded-md text-xs font-bold hover:bg-gray-200 transition-colors"
                >
                  Add Task
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Task Sections */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-600 flex items-center gap-2 px-1">
          <CalendarIcon size={14} className="text-indigo-400" />
          Active Pipeline
          <span className="ml-auto font-mono text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-indigo-400 border border-indigo-500/10">{activeTasks.length}</span>
        </h3>
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {activeTasks.length > 0 ? (
              activeTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onUpdate={onUpdate} 
                  onDelete={onDelete}
                  members={members}
                />
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="py-12 flex flex-col items-center justify-center text-gray-600 border-2 border-dashed border-brand-border rounded-xl bg-white/[0.02]"
              >
                <CheckCircle2 size={40} className="mb-4 opacity-10" />
                <p className="text-sm font-medium">Pipeline empty. Define your next focus session.</p>
                <button 
                  onClick={() => setIsAdding(true)}
                  className="mt-2 text-indigo-400 text-xs font-bold hover:text-indigo-300"
                >
                  + Create New Task
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {completedTasks.length > 0 && (
        <section className="space-y-4 mt-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-600 flex items-center gap-2 px-1">
            <CheckCircle2 size={14} className="text-indigo-400 opacity-50" />
            Archive
            <span className="ml-auto font-mono text-[10px] bg-white/5 px-2 py-0.5 rounded-full text-gray-600 border border-brand-border">{completedTasks.length}</span>
          </h3>
          <div className="space-y-3 opacity-60">
            {completedTasks.map(task => (
              <TaskItem 
                key={task.id} 
                task={task} 
                onUpdate={onUpdate} 
                onDelete={onDelete}
                members={members}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
