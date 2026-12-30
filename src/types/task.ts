// todo: tek seferlik iş, counter: tekrar eden sayaç, goal: belli miktara ulaşılan hedef
export type TaskKind = 'todo' | 'counter' | 'goal';

export type Task = {
  id: number;
  kind: TaskKind;
  title: string;
  description: string;
  category: string; // liste adı
  current: number; // goal: miktar, todo: biten alt adım, counter: toplam
  target: number; // goal: hedef, todo: alt adım sayısı (0 olabilir)
  dueDate: string | null; // YYYY-MM-DD; sayaçta hep null
  createdDate: string; // YYYY-MM-DD, yerel
  nextStepId: number | null; // sıradaki alt adım
  nextStep: string | null;
  done: boolean; // yalnızca todo
  pinned: boolean; // listelerde en üstte durur
  multiple: boolean; // sayaç günde birden fazla sayılabilir mi
  today: number; // sayacın bugünkü değeri
  weeklyTarget: number; // sayacın haftalık gün hedefi; 0 ise yok
  activeDays: number; // sayacın en az bir kez sayıldığı gün sayısı
  week: string[]; // son 7 günde sayılan günler
};

export type Step = { id: number; title: string; done: boolean };

export type ProgressEntry = { id: number; amount: number; createdAt: string };

export type Note = { id: number; text: string; createdAt: string };

export type TaskInput = Pick<Task, 'kind' | 'title' | 'description' | 'category' | 'target' | 'dueDate' | 'multiple' | 'weeklyTarget'> & {
  steps: { id?: number; title: string }[];
  note?: string; // yalnızca oluştururken yazılan ilk not
};

// Hazır gelen listeler; adları veritabanında İngilizce durur, ekranda çevrilir.
export const DEFAULT_LISTS = ['Personal', 'Work', 'Health', 'Education'] as const;

export function isCompleted(task: Task) {
  if (task.kind === 'todo') return task.done;
  if (task.kind === 'goal') return task.current >= task.target;
  return false; // sayacın bitişi yok
}

export function getPercent(task: Task) {
  if (isCompleted(task)) return 100;
  if (task.kind === 'counter') return task.today > 0 ? 100 : 0;
  if (task.target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.floor((task.current / task.target) * 100)));
}

export function isOverdue(task: Task, today: string) {
  return !isCompleted(task) && task.dueDate !== null && task.dueDate < today;
}

export function getOverallPercent(tasks: Task[]) {
  const finite = tasks.filter((task) => task.kind !== 'counter');
  if (finite.length === 0) return 0;
  return Math.floor(finite.reduce((sum, task) => sum + getPercent(task), 0) / finite.length);
}

// Bitiş tarihine göre; tarihsizler sona, eşitlikte önce eklenen.
export function byDueDate(a: Task, b: Task) {
  return (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') || a.id - b.id;
}

// Sabitlenenler önce, kendi aralarında bitiş tarihine göre.
export function byPinned(a: Task, b: Task) {
  return Number(b.pinned) - Number(a.pinned) || byDueDate(a, b);
}

// Pazartesiden başlayan bu haftada sayacın sayıldığı gün sayısı.
export function daysThisWeek(week: string[], today: string) {
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7; // pazartesi 0
  return week.filter((day) => daysBetween(day, today) <= weekday).length;
}

// UTC üzerinden sayılır ki yaz saati geçişi gün sayısını kaydırmasın.
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

// Görev açıldığı günden bitişe düz tempoda ilerleseydi bugün olması gerekenin altında mı?
export function isBehind(task: Task, today: string) {
  if (isCompleted(task) || task.dueDate === null) return false;
  const left = daysBetween(today, task.dueDate);
  if (left < 0) return true;
  const age = Math.max(0, daysBetween(task.createdDate, today));
  return age > 0 && task.current < (task.target * age) / (age + left);
}

// Seçilen güne düşen pay: kalan iş, o günden bitişe kadarki günlere bölünür.
export function dailyShare(task: Task, today: string, offset: number) {
  if (task.dueDate === null) return 0;
  const days = daysBetween(today, task.dueDate) - offset + 1;
  return Math.ceil((task.target - task.current) / Math.max(days, 1));
}
