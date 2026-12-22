// count: sayılabilir hedef, steps: ilerlemesi işaretlenen adımlardan gelen görev
export type TaskKind = 'count' | 'steps';

export type Task = {
  id: number;
  kind: TaskKind;
  title: string;
  description: string;
  category: Category;
  current: number;
  target: number;
  dueDate: string; // YYYY-MM-DD
};

export type Step = { id: number; title: string; done: boolean };

export type ProgressEntry = { id: number; amount: number; createdAt: string };

export type Note = { id: number; text: string; createdAt: string };

export type TaskInput = Omit<Task, 'id' | 'current'> & {
  steps: { id?: number; title: string }[];
  note?: string; // yalnızca oluştururken yazılan ilk not
};

export const CATEGORIES = ['Personal', 'Work', 'Health', 'Education'] as const;
export type Category = (typeof CATEGORIES)[number];

export const SORTS = ['dueDate', 'progress', 'newest'] as const;
export type Sort = (typeof SORTS)[number];

export function getPercent(task: Task) {
  if (task.target <= 0) return 0;
  const percent = Math.floor((task.current / task.target) * 100);
  return Math.min(100, Math.max(0, percent));
}

export function isCompleted(task: Task) {
  return task.target > 0 && task.current >= task.target;
}

export function isOverdue(task: Task, today: string) {
  return !isCompleted(task) && task.dueDate < today;
}

export function getOverallPercent(tasks: Task[]) {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((sum, task) => sum + getPercent(task), 0);
  return Math.floor(total / tasks.length);
}

// Biten görevler her sıralamada sona gider.
export function sortTasks(tasks: Task[], sort: Sort) {
  return [...tasks].sort((a, b) => {
    const done = Number(isCompleted(a)) - Number(isCompleted(b));
    if (done !== 0) return done;
    if (sort === 'newest') return b.id - a.id;
    if (sort === 'progress') return getPercent(b) - getPercent(a) || a.id - b.id;
    return a.dueDate.localeCompare(b.dueDate) || a.id - b.id;
  });
}
