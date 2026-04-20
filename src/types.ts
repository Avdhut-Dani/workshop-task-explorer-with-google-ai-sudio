import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  memberIds: string[];
  createdAt: string;
  isArchive?: boolean;
}

export interface Task {
  id: string;
  projectId: string; // New field for collaboration
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string;
  priority: Priority;
  category: string;
  subtasks: SubTask[];
  timeSpent: number; // in seconds
  createdAt: string;
  creatorId: string; // New field
  assignedTo?: string; // New field (uid)
  completedAt?: string;
  isRecurring?: boolean;
  recurrencePattern?: 'daily' | 'weekly';
}

export interface ProductivityMetric {
  date: string;
  completed: number;
  timeSpent: number;
}

export const CATEGORIES = ['Work', 'Personal', 'Health', 'Learning', 'Other'];
export const PRIORITY_LEVELS: { label: string; value: Priority; color: string }[] = [
  { label: 'Low', value: 'low', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  { label: 'Medium', value: 'medium', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  { label: 'High', value: 'high', color: 'bg-red-500/10 text-red-500 border-red-500/20' },
  { label: 'Urgent', value: 'urgent', color: 'bg-red-600/20 text-red-500 border-red-600/30' },
];
