import type { Task } from '../types/task';

export const sampleTasks: Task[] = [
  { id: 1, title: 'Java öğren', category: 'Education', current: 15, target: 30, dueDate: '2027-01-30' },
  { id: 2, title: 'Spor yap', category: 'Health', current: 7, target: 60, dueDate: '2027-03-07' },
  { id: 3, title: 'Kitap oku', category: 'Personal', current: 8, target: 30, dueDate: '2027-02-28' },
  { id: 4, title: 'Mobil app projesi', category: 'Work', current: 19, target: 25, dueDate: '2027-01-15' },
  { id: 5, title: 'Python öğren', category: 'Education', current: 30, target: 30, dueDate: '2026-12-28' },
];
