import type { SQLiteDatabase } from 'expo-sqlite';

import type { Task, TaskInput } from '../types/task';

const SELECT_TASKS = `
  SELECT
    t.id,
    t.title,
    t.description,
    t.category,
    t.target,
    t.due_date AS dueDate,
    COALESCE((SELECT SUM(p.amount) FROM progress_entries p WHERE p.task_id = t.id), 0) AS current
  FROM tasks t
`;

export function getTasks(db: SQLiteDatabase) {
  return db.getAllAsync<Task>(`${SELECT_TASKS} ORDER BY t.id`);
}

export function getTask(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Task>(`${SELECT_TASKS} WHERE t.id = ?`, id);
}

export async function insertTask(db: SQLiteDatabase, task: TaskInput) {
  const result = await db.runAsync(
    'INSERT INTO tasks (title, description, category, target, due_date) VALUES (?, ?, ?, ?, ?)',
    task.title,
    task.description,
    task.category,
    task.target,
    task.dueDate
  );
  return result.lastInsertRowId;
}

export async function updateTask(db: SQLiteDatabase, id: number, task: TaskInput) {
  const result = await db.runAsync(
    'UPDATE tasks SET title = ?, description = ?, category = ?, target = ?, due_date = ? WHERE id = ?',
    task.title,
    task.description,
    task.category,
    task.target,
    task.dueDate,
    id
  );
  if (result.changes === 0) throw new Error(`Görev bulunamadı: ${id}`);
}

export async function addProgress(db: SQLiteDatabase, taskId: number, amount: number) {
  await db.runAsync('INSERT INTO progress_entries (task_id, amount) VALUES (?, ?)', taskId, amount);
}
