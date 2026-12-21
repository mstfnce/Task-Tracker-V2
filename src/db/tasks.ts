import type { SQLiteDatabase } from 'expo-sqlite';

import type { NewTask, Task } from '../types/task';

export function getTasks(db: SQLiteDatabase) {
  return db.getAllAsync<Task>(`
    SELECT
      t.id,
      t.title,
      t.description,
      t.category,
      t.target,
      t.due_date AS dueDate,
      COALESCE(SUM(p.amount), 0) AS current
    FROM tasks t
    LEFT JOIN progress_entries p ON p.task_id = t.id
    GROUP BY t.id
    ORDER BY t.id
  `);
}

export async function insertTask(db: SQLiteDatabase, task: NewTask) {
  const result = await db.runAsync(
    'INSERT INTO tasks (title, description, category, target, due_date) VALUES (?, ?, ?, ?, ?)',
    task.title,
    task.description,
    task.category,
    task.target,
    task.dueDate
  );
  const id = result.lastInsertRowId;
  if (task.current !== 0) await addProgress(db, id, task.current);
  return id;
}

export async function addProgress(db: SQLiteDatabase, taskId: number, amount: number) {
  await db.runAsync('INSERT INTO progress_entries (task_id, amount) VALUES (?, ?)', taskId, amount);
}
