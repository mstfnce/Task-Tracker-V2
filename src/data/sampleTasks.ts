import type { TaskInput } from '../types/task';

const base = { description: '', steps: [], multiple: false, target: 1, dueDate: null } as const;
const goal = { ...base, kind: 'goal', current: 0 } as const;
const counter = { ...base, kind: 'counter', current: 0 } as const;
const todo = { ...base, kind: 'todo', current: 0 } as const;

export const sampleTasks: (Omit<TaskInput, 'steps'> & { steps: readonly { title: string }[]; current: number })[] = [
  { ...todo, title: 'Faturayı yatır', category: 'Personal', dueDate: '2026-12-24' },
  {
    ...todo,
    title: 'Staj raporunu teslim et',
    category: 'Work',
    dueDate: '2026-12-28',
    steps: [{ title: 'Taslağı yaz' }, { title: 'Ekran görüntülerini ekle' }],
  },
  { ...counter, title: 'Spor', category: 'Health' },
  { ...counter, title: 'Su iç', category: 'Health', multiple: true },
  { ...goal, title: 'Java öğren', category: 'Education', current: 15, target: 30, dueDate: '2027-01-30' },
  { ...goal, title: 'Kitap oku', category: 'Personal', current: 8, target: 30, dueDate: '2027-02-28' },
];
