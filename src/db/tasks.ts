import type { SQLiteDatabase } from 'expo-sqlite';

import type { Note, ProgressEntry, Step, Task, TaskInput } from '../types/task';

const SELECT_TASKS = `
  SELECT
    t.id,
    t.kind,
    t.title,
    t.description,
    t.category,
    t.due_date AS dueDate,
    date(t.created_at, 'localtime') AS createdDate,
    (SELECT s.id FROM steps s WHERE s.task_id = t.id AND s.done_at IS NULL ORDER BY s.position, s.id LIMIT 1)
      AS nextStepId,
    (SELECT s.title FROM steps s WHERE s.task_id = t.id AND s.done_at IS NULL ORDER BY s.position, s.id LIMIT 1)
      AS nextStep,
    CASE t.kind
      WHEN 'steps' THEN (SELECT COUNT(*) FROM steps s WHERE s.task_id = t.id)
      ELSE t.target
    END AS target,
    CASE t.kind
      WHEN 'steps' THEN (SELECT COUNT(*) FROM steps s WHERE s.task_id = t.id AND s.done_at IS NOT NULL)
      ELSE COALESCE((SELECT SUM(p.amount) FROM progress_entries p WHERE p.task_id = t.id), 0)
    END AS current
  FROM tasks t
`;

export function getTasks(db: SQLiteDatabase) {
  return db.getAllAsync<Task>(`${SELECT_TASKS} WHERE t.deleted_at IS NULL ORDER BY t.id`);
}

export function getTask(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Task>(`${SELECT_TASKS} WHERE t.id = ? AND t.deleted_at IS NULL`, id);
}

export async function getSteps(db: SQLiteDatabase, taskId: number): Promise<Step[]> {
  const rows = await db.getAllAsync<{ id: number; title: string; done: number }>(
    'SELECT id, title, done_at IS NOT NULL AS done FROM steps WHERE task_id = ? ORDER BY position, id',
    taskId
  );
  return rows.map((row) => ({ ...row, done: row.done === 1 }));
}

export function getRecentProgress(db: SQLiteDatabase, taskId: number) {
  return db.getAllAsync<ProgressEntry>(
    `SELECT id, amount, created_at AS createdAt
     FROM progress_entries WHERE task_id = ? ORDER BY id DESC LIMIT 100`,
    taskId
  );
}

export function getNotes(db: SQLiteDatabase, taskId: number) {
  return db.getAllAsync<Note>(
    'SELECT id, text, created_at AS createdAt FROM notes WHERE task_id = ? ORDER BY id DESC',
    taskId
  );
}

export async function addNote(db: SQLiteDatabase, taskId: number, text: string) {
  await db.runAsync('INSERT INTO notes (task_id, text) VALUES (?, ?)', taskId, text);
}

export async function deleteNote(db: SQLiteDatabase, id: number) {
  await db.runAsync('DELETE FROM notes WHERE id = ?', id);
}

// Adımlı görevin hedefi adım sayısından hesaplanır; sütun boş kalamadığı için 1 yazılır.
const storedTarget = (task: TaskInput) => (task.kind === 'steps' ? 1 : task.target);

// Kendi transaction'ını açmaz; çağıran açmalıdır.
export async function insertTaskRows(db: SQLiteDatabase, task: TaskInput) {
  const { lastInsertRowId } = await db.runAsync(
    'INSERT INTO tasks (kind, title, description, category, target, due_date) VALUES (?, ?, ?, ?, ?, ?)',
    task.kind,
    task.title,
    task.description,
    task.category,
    storedTarget(task),
    task.dueDate
  );
  for (const [position, step] of task.steps.entries()) {
    await db.runAsync(
      'INSERT INTO steps (task_id, title, position) VALUES (?, ?, ?)',
      lastInsertRowId,
      step.title,
      position
    );
  }
  if (task.note) await addNote(db, lastInsertRowId, task.note);
  return lastInsertRowId;
}

export function insertTask(db: SQLiteDatabase, task: TaskInput) {
  return db.withTransactionAsync(async () => {
    await insertTaskRows(db, task);
  });
}

export function updateTask(db: SQLiteDatabase, id: number, task: TaskInput) {
  return db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      'UPDATE tasks SET title = ?, description = ?, category = ?, target = ?, due_date = ? WHERE id = ?',
      task.title,
      task.description,
      task.category,
      storedTarget(task),
      task.dueDate,
      id
    );
    if (result.changes === 0) throw new Error(`Görev bulunamadı: ${id}`);

    const kept = new Set(task.steps.map((step) => step.id));
    for (const step of await getSteps(db, id)) {
      if (!kept.has(step.id)) await db.runAsync('DELETE FROM steps WHERE id = ?', step.id);
    }
    for (const [position, step] of task.steps.entries()) {
      if (step.id === undefined) {
        await db.runAsync('INSERT INTO steps (task_id, title, position) VALUES (?, ?, ?)', id, step.title, position);
      } else {
        await db.runAsync(
          'UPDATE steps SET title = ?, position = ? WHERE id = ? AND task_id = ?',
          step.title,
          position,
          step.id,
          id
        );
      }
    }
  });
}

// Toplam 0'ın altına inmez, hedefi aşmaz. Sınır tek sorguda uygulanır; hızlı dokunuşlar da güvenlidir.
export async function addProgress(db: SQLiteDatabase, taskId: number, amount: number) {
  await db.runAsync(
    `INSERT INTO progress_entries (task_id, amount)
     SELECT id, allowed FROM (
       SELECT id, MAX(MIN($amount, MAX(target - total, 0)), -total) AS allowed FROM (
         SELECT t.id, t.target,
           COALESCE((SELECT SUM(p.amount) FROM progress_entries p WHERE p.task_id = t.id), 0) AS total
         FROM tasks t WHERE t.id = $id AND t.kind = 'count'
       )
     ) WHERE allowed <> 0`,
    { $id: taskId, $amount: amount }
  );
}

export async function setStepDone(db: SQLiteDatabase, stepId: number, done: boolean) {
  await db.runAsync(
    `UPDATE steps SET done_at = CASE WHEN ? THEN datetime('now') END WHERE id = ?`,
    done ? 1 : 0,
    stepId
  );
}

export async function deleteTask(db: SQLiteDatabase, id: number) {
  await db.runAsync(`UPDATE tasks SET deleted_at = strftime('%Y-%m-%d %H:%M:%f', 'now') WHERE id = ?`, id);
}

export async function restoreTask(db: SQLiteDatabase, id: number) {
  await db.runAsync('UPDATE tasks SET deleted_at = NULL WHERE id = ?', id);
}

export function getLastDeletedTask(db: SQLiteDatabase) {
  return db.getFirstAsync<{ id: number; title: string }>(
    'SELECT id, title FROM tasks WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC LIMIT 1'
  );
}

export async function purgeDeletedTasks(db: SQLiteDatabase) {
  await db.runAsync('DELETE FROM tasks WHERE deleted_at IS NOT NULL');
}

export type Activity = {
  key: string;
  taskId: number;
  title: string;
  amount: number | null; // adımda null
  step: string | null;
  createdAt: string;
};

export function getActivity(db: SQLiteDatabase) {
  return db.getAllAsync<Activity>(
    `SELECT 'p' || p.id AS key, t.id AS taskId, t.title, p.amount, NULL AS step, p.created_at AS createdAt
     FROM progress_entries p JOIN tasks t ON t.id = p.task_id WHERE t.deleted_at IS NULL
     UNION ALL
     SELECT 's' || s.id, t.id, t.title, NULL, s.title, s.done_at
     FROM steps s JOIN tasks t ON t.id = s.task_id WHERE t.deleted_at IS NULL AND s.done_at IS NOT NULL
     ORDER BY createdAt DESC LIMIT 200`
  );
}

export function getAllNotes(db: SQLiteDatabase) {
  return db.getAllAsync<Note & { taskId: number; title: string }>(
    `SELECT n.id, n.text, n.created_at AS createdAt, t.id AS taskId, t.title
     FROM notes n JOIN tasks t ON t.id = n.task_id WHERE t.deleted_at IS NULL ORDER BY n.id DESC`
  );
}
