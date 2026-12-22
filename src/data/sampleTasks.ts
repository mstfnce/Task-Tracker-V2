import type { TaskInput } from '../types/task';

export const sampleTasks: (TaskInput & { current: number })[] = [
  { title: 'Java öğren', description: '', category: 'Education', current: 15, target: 30, dueDate: '2027-01-30' },
  { title: 'Spor yap', description: '', category: 'Health', current: 7, target: 60, dueDate: '2027-03-07' },
  { title: 'Kitap oku', description: '', category: 'Personal', current: 8, target: 30, dueDate: '2027-02-28' },
  { title: 'Mobil app projesi', description: '', category: 'Work', current: 19, target: 25, dueDate: '2027-01-15' },
  { title: 'Python öğren', description: '', category: 'Education', current: 30, target: 30, dueDate: '2026-12-28' },
];
