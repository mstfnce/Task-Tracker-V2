import type { SQLiteDatabase } from 'expo-sqlite';

import type { TaskKind } from '../types/task';
import { toIsoDate } from '../utils/date';
import { insertTaskRows } from './tasks';

type Demo = {
  kind: TaskKind;
  title: string;
  category: string;
  due?: number; // bugünden kaç gün sonra
  target?: number;
  multiple?: boolean;
  weekly?: number;
  steps?: string[];
  doneSteps?: number;
  done?: boolean;
  note?: string;
  age?: number; // kaç gün önce açıldı
  progress?: [daysAgo: number, amount: number][];
};

const DEMO: Demo[] = [
  { kind: 'todo', title: 'Elektrik faturasını yatır', category: 'Personal', due: 0, note: 'Son gün bugün' },
  { kind: 'todo', title: 'Danışmana mail at', category: 'Education', due: 1 },
  { kind: 'todo', title: 'Kargoyu teslim al', category: 'Personal', due: -2 },
  {
    kind: 'todo',
    title: 'Sunum hazırla',
    category: 'Work',
    due: 4,
    steps: ['Taslak çıkar', 'Slaytları hazırla', 'Prova yap'],
    doneSteps: 1,
    note: 'En fazla 10 slayt',
  },
  { kind: 'todo', title: 'Diş randevusu al', category: 'Health' },
  { kind: 'todo', title: 'Kimlik fotokopisi çektir', category: 'Personal', due: -1, done: true },
  {
    kind: 'counter',
    title: 'Spor',
    category: 'Health',
    age: 20,
    weekly: 3,
    progress: [[12, 1], [9, 1], [6, 1], [4, 1], [3, 1], [1, 1]],
  },
  {
    kind: 'counter',
    title: 'Su iç',
    category: 'Health',
    multiple: true,
    age: 6,
    progress: [[5, 6], [4, 8], [2, 5], [1, 7], [0, 3]],
  },
  {
    kind: 'goal',
    title: 'Java öğren',
    category: 'Education',
    target: 30,
    due: 39,
    age: 20,
    progress: [[14, 5], [8, 4], [3, 3], [1, 3]],
  },
  {
    kind: 'goal',
    title: 'Kitap oku',
    category: 'Personal',
    target: 300,
    due: 20,
    age: 25,
    progress: [[18, 40], [10, 25], [2, 15]],
  },
  {
    kind: 'goal',
    title: 'Mobil app projesi',
    category: 'Work',
    target: 25,
    due: 12,
    age: 15,
    progress: [[13, 6], [9, 5], [5, 5], [1, 3]],
    note: 'Bildirim kısmı sırada',
  },
];

const fromToday = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
};

// Aynı adlı görev varsa atlanır; kullanıcının kendi verisine dokunulmaz.
async function insertDemo(db: SQLiteDatabase) {
  for (const demo of DEMO) {
    if (await db.getFirstAsync('SELECT 1 FROM tasks WHERE title = ?', demo.title)) continue;
    const id = await insertTaskRows(db, {
      kind: demo.kind,
      title: demo.title,
      description: '',
      category: demo.category,
      target: demo.target ?? 1,
      dueDate: demo.due === undefined ? null : fromToday(demo.due),
      multiple: demo.multiple ?? false,
      weeklyTarget: demo.weekly ?? 0,
      steps: (demo.steps ?? []).map((title) => ({ title })),
      note: demo.note,
    });
    if (demo.age) {
      await db.runAsync(`UPDATE tasks SET created_at = datetime('now', ?) WHERE id = ?`, `-${demo.age} days`, id);
    }
    if (demo.done) await db.runAsync(`UPDATE tasks SET done_at = datetime('now') WHERE id = ?`, id);
    if (demo.doneSteps) {
      await db.runAsync(
        `UPDATE steps SET done_at = datetime('now') WHERE task_id = ? AND position < ?`,
        id,
        demo.doneSteps
      );
    }
    for (const [daysAgo, amount] of demo.progress ?? []) {
      await db.runAsync(
        `INSERT INTO progress_entries (task_id, amount, created_at) VALUES (?, ?, datetime('now', ?))`,
        id,
        amount,
        `-${daysAgo} days`
      );
    }
  }
}

// Yalnızca geliştirme sırasında, bir kez çalışır; silinen test görevleri geri gelmez.
export async function seedDemo(db: SQLiteDatabase) {
  if (await db.getFirstAsync(`SELECT 1 FROM settings WHERE key = 'demoSeed'`)) return;
  await db.withTransactionAsync(async () => {
    await insertDemo(db);
    await db.runAsync(`INSERT INTO settings (key, value) VALUES ('demoSeed', '1')`);
  });
}
