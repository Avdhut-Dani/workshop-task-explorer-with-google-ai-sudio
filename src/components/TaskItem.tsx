import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Circle, 
  CheckCircle2, 
  MoreVertical, 
  Calendar, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  Clock,
  PlayCircle,
  Tag,
  Layers,
  MessageSquare,
  Send
} from 'lucide-react';
import { Task, Priority, PRIORITY_LEVELS, cn, Comment, UserProfile } from '../types.ts';
import { formatDistanceToNow } from 'date-fns';
import { CollaborationService } from '../lib/collaboration';
import { useAuth } from '../hooks/useAuth';

interface TaskItemProps {
  key?: string;
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
  members: UserProfile[];
}

export default function TaskItem({ task, onUpdate, onDelete, members }: TaskItemProps) {
  const { user, profile } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  // Subscribe to comments when expanded
  useEffect(() => {
    if (isExpanded && task.projectId && task.id) {
      const unsub = CollaborationService.subscribeToComments(task.projectId, task.id, (cList) => {
        setComments(cList);
      });
      return () => unsub();
    }
  }, [isExpanded, task.projectId, task.id]);

  const handleAddComment = async () => {
    if (!newComment.trim() || !user || !profile || !task.projectId) return;
    
    await CollaborationService.addComment(task.projectId, task.id, {
      userId: user.uid,
      userName: profile.displayName,
      text: newComment,
      createdAt: new Date().toISOString()
    });
    setNewComment('');
  };

  const toggleComplete = () => {
    onUpdate({ 
      ...task, 
      completed: !task.completed,
      completedAt: !task.completed ? new Date().toISOString() : undefined 
    });
  };

  const priorityMeta = PRIORITY_LEVELS.find(p => p.value === task.priority) || PRIORITY_LEVELS[0];
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

  const subtasksCompletedCount = task.subtasks.filter(s => s.completed).length;
  const progressPercent = task.subtasks.length > 0 
    ? Math.round((subtasksCompletedCount / task.subtasks.length) * 100) 
    : 0;

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "group relative bg-brand-card border border-brand-border rounded-xl overflow-hidden transition-all duration-300",
        task.completed ? "opacity-50 grayscale-[0.5]" : "hover:shadow-lg hover:shadow-black/50"
      )}
    >
      <div className="flex items-center p-4">
        <button 
          onClick={toggleComplete}
          className={cn(
            "w-6 h-6 border-2 rounded-md mr-4 flex items-center justify-center transition-all active:scale-90",
            task.completed 
              ? "bg-indigo-600 border-indigo-600" 
              : "border-gray-500/30 hover:border-indigo-500/50 hover:bg-white/5"
          )}
        >
          {task.completed && <CheckCircle2 className="text-white" size={14} />}
        </button>

        <div className="flex-1 min-w-0" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="flex items-center gap-3">
            <h3 className={cn(
              "text-sm font-semibold transition-all truncate cursor-pointer",
              task.completed ? "text-gray-500 line-through" : "text-white"
            )}>
              {task.title}
            </h3>
            <span className={cn(
              "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
              priorityMeta.color
            )}>
              {priorityMeta.label}
            </span>
            {isOverdue && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border border-red-500/30 bg-red-500/10 text-red-500 uppercase tracking-wider">
                Overdue
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 mt-1.5">
            <div className="flex items-center gap-1.5">
              <Tag size={14} className="text-gray-600" />
              <span className="text-xs text-gray-500">{task.category}</span>
            </div>
            {task.subtasks.length > 0 && (
              <div className="flex items-center gap-1.5 border-l border-brand-border pl-4">
                <Layers size={14} className="text-gray-600" />
                <span className="text-xs text-gray-500 italic">
                  {task.subtasks.length} Subtasks ({subtasksCompletedCount} complete)
                </span>
              </div>
            )}
          </div>
        </div>

        {task.subtasks.length > 0 && (
          <div className="w-32 h-1 bg-white/5 rounded-full overflow-hidden mr-6">
            <div 
              className="h-full bg-indigo-500 transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500 whitespace-nowrap">
            {task.dueDate ? formatDistanceToNow(new Date(task.dueDate), { addSuffix: true }) : 'No date'}
          </span>
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => onDelete(task.id)}
              className="p-1.5 hover:bg-white/5 rounded-lg text-gray-500 hover:text-red-400 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-zinc-900/50 border-t border-brand-border/30 px-4 py-3"
          >
            {task.description && (
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed max-w-lg">
                {task.description}
              </p>
            )}

            {/* Subtasks */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">Subtasks</span>
                <div className="h-1.5 w-24 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    className="h-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.4)]" 
                  />
                </div>
              </div>

              {/* Subtask Input */}
              <div className="flex items-center gap-2 mb-4">
                <input 
                  type="text"
                  placeholder="Inject subtask..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const target = e.target as HTMLInputElement;
                      if (!target.value.trim()) return;
                      const newSubtask = {
                        id: crypto.randomUUID(),
                        title: target.value,
                        completed: false
                      };
                      onUpdate({ ...task, subtasks: [...task.subtasks, newSubtask] });
                      target.value = '';
                    }
                  }}
                  className="bg-white/5 border border-brand-border rounded px-3 py-1 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500/50 flex-1 transition-colors"
                />
              </div>

              <div className="space-y-2 ml-1">
                {task.subtasks.map((st, i) => (
                  <div key={st.id} className="flex items-center gap-3">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        const newSubtasks = [...task.subtasks];
                        newSubtasks[i] = { ...st, completed: !st.completed };
                        onUpdate({ ...task, subtasks: newSubtasks });
                      }}
                      className="transition-transform active:scale-90"
                    >
                      {st.completed ? (
                        <CheckCircle2 className="text-indigo-400" size={14} />
                      ) : (
                        <Circle className="text-zinc-700 hover:text-zinc-500" size={14} />
                      )}
                    </button>
                    <span className={cn(
                      "text-xs transition-colors",
                      st.completed ? "text-zinc-600 line-through" : "text-zinc-400"
                    )}>
                      {st.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Discussions */}
            <div className="mt-8 pt-6 border-t border-brand-border">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare size={14} className="text-zinc-600" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">Thread Discussion</span>
              </div>
              
              <div className="space-y-4 mb-6 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                {comments.length > 0 ? (
                  comments.map(comment => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-6 h-6 rounded-full bg-indigo-600/20 flex items-center justify-center text-[10px] font-bold text-indigo-400 shrink-0">
                        {comment.userName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-gray-300">{comment.userName}</span>
                          <span className="text-[8px] text-gray-600 uppercase">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">{comment.text}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-zinc-700 italic">No activity yet. Start the conversation.</p>
                )}
              </div>

              <div className="relative group/input">
                <input 
                  type="text"
                  placeholder="Share an update or question..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                  className="w-full bg-black/30 border border-brand-border rounded-lg px-4 py-2 text-xs text-white placeholder:text-gray-700 focus:outline-none focus:border-indigo-500/50 transition-all pr-10"
                />
                <button 
                  onClick={handleAddComment}
                  className="absolute right-2 top-1.5 p-1 text-gray-600 hover:text-indigo-400 transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
