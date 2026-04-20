import { Task, ProductivityMetric } from '../types.ts';

const TASKS_KEY = 'nexus_tasks';
const METRICS_KEY = 'nexus_metrics';

export const StorageService = {
  getTasks: (): Task[] => {
    const data = localStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveTasks: (tasks: Task[]) => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  },
  getMetrics: (): ProductivityMetric[] => {
    const data = localStorage.getItem(METRICS_KEY);
    return data ? JSON.parse(data) : [];
  },
  saveMetrics: (metrics: ProductivityMetric[]) => {
    localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
  }
};
