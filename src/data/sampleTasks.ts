import type { TaskInput } from '../types/task';

const base = { kind: 'count', description: '', steps: [] } as const;

export const sampleTasks: (Omit<TaskInput, 'steps'> & { steps: readonly { title: string }[]; current: number })[] = [
  { ...base, title: 'Java öğren', category: 'Education', current: 15, target: 30, dueDate: '2027-01-30' },
  { ...base, title: 'Spor yap', category: 'Health', current: 7, target: 60, dueDate: '2027-03-07' },
  { ...base, title: 'Kitap oku', category: 'Personal', current: 8, target: 30, dueDate: '2027-02-28' },
  { ...base, title: 'Mobil app projesi', category: 'Work', current: 19, target: 25, dueDate: '2027-01-15' },
  { ...base, title: 'Python öğren', category: 'Education', current: 30, target: 30, dueDate: '2026-12-28' },
];
