export type Task = {
  id: number;
  title: string;
  description: string;
  category: string;
  current: number;
  target: number;
  dueDate: string; // YYYY-MM-DD
};

export type TaskInput = Omit<Task, 'id' | 'current'>;

export const CATEGORIES = ['Personal', 'Work', 'Health', 'Education'];

export function getPercent(task: Task) {
  if (task.target <= 0) return 0;
  const percent = Math.floor((task.current / task.target) * 100);
  return Math.min(100, Math.max(0, percent));
}

export function isCompleted(task: Task) {
  return task.target > 0 && task.current >= task.target;
}

export function getOverallPercent(tasks: Task[]) {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((sum, task) => sum + getPercent(task), 0);
  return Math.floor(total / tasks.length);
}
