import type { SQLiteDatabase } from 'expo-sqlite';

import { sampleTasks } from '../data/sampleTasks';
import { addProgress, insertTask } from './tasks';

export const DATABASE_NAME = 'task-tracker.db';

const CREATE_TABLES = `
  CREATE TABLE tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    target INTEGER NOT NULL CHECK (target > 0),
    due_date TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE progress_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
    amount INTEGER NOT NULL CHECK (amount <> 0),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX idx_progress_entries_task_id ON progress_entries (task_id);
`;

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  // SQLite yabancı anahtarları varsayılan olarak denetlemez, her bağlantıda açılması gerekir.
  await db.execAsync('PRAGMA foreign_keys = ON');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(CREATE_TABLES);
      // Örnek görevler yalnızca geliştirme sırasında eklenir.
      if (__DEV__) {
        for (const task of sampleTasks) {
          const id = await insertTask(db, task);
          await addProgress(db, id, task.current);
        }
      }
      await db.execAsync('PRAGMA user_version = 1');
    });
  }
}
