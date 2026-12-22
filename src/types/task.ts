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
  createdDate: string; // YYYY-MM-DD, yerel
  nextStepId: number | null; // adımlı görevde sıradaki adım
  nextStep: string | null;
};

export type Step = { id: number; title: string; done: boolean };

export type ProgressEntry = { id: number; amount: number; createdAt: string };

export type Note = { id: number; text: string; createdAt: string };

export type TaskInput = Omit<Task, 'id' | 'current' | 'createdDate' | 'nextStepId' | 'nextStep'> & {
  steps: { id?: number; title: string }[];
  note?: string; // yalnızca oluştururken yazılan ilk not
};

export const CATEGORIES = ['Personal', 'Work', 'Health', 'Education'] as const;
export type Category = (typeof CATEGORIES)[number];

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

// Bitiş tarihine göre; aynı günse önce eklenen.
export function byDueDate(a: Task, b: Task) {
  return a.dueDate.localeCompare(b.dueDate) || a.id - b.id;
}

// UTC üzerinden sayılır ki yaz saati geçişi gün sayısını kaydırmasın.
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

// Görev açıldığı günden bitişe düz tempoda ilerleseydi bugün olması gerekenin altında mı?
export function isBehind(task: Task, today: string) {
  if (isCompleted(task)) return false;
  const left = daysBetween(today, task.dueDate);
  if (left < 0) return true;
  const age = Math.max(0, daysBetween(task.createdDate, today));
  return age > 0 && task.current < (task.target * age) / (age + left);
}

// Seçilen güne düşen pay: kalan iş, o günden bitişe kadarki günlere bölünür.
export function dailyShare(task: Task, today: string, offset: number) {
  const days = daysBetween(today, task.dueDate) - offset + 1;
  return Math.ceil((task.target - task.current) / Math.max(days, 1));
}
