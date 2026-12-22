import type { SQLiteDatabase } from 'expo-sqlite';

import { sampleTasks } from '../data/sampleTasks';
import { addProgress, insertTaskRows, purgeDeletedTasks } from './tasks';

export const DATABASE_NAME = 'task-tracker.db';

// Yayınlanmış bir adım değiştirilmez; şema değişikliği listenin sonuna eklenir.
const MIGRATIONS = [
  `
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
  `,
  `
  ALTER TABLE tasks ADD COLUMN kind TEXT NOT NULL DEFAULT 'count' CHECK (kind IN ('count', 'steps'));
  ALTER TABLE tasks ADD COLUMN deleted_at TEXT;

  CREATE TABLE steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position INTEGER NOT NULL,
    done_at TEXT
  );

  CREATE INDEX idx_steps_task_id ON steps (task_id);

  CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  `,
  `
  CREATE TABLE notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks (id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX idx_notes_task_id ON notes (task_id);
  `,
];

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  // SQLite yabancı anahtarları varsayılan olarak denetlemez, her bağlantıda açılması gerekir.
  await db.execAsync('PRAGMA foreign_keys = ON');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < MIGRATIONS.length) {
    await db.withTransactionAsync(async () => {
      for (const migration of MIGRATIONS.slice(version)) await db.execAsync(migration);
      // Örnek görevler yalnızca geliştirme sırasında, boş veritabanına eklenir.
      if (__DEV__ && version === 0) {
        for (const task of sampleTasks) {
          const id = await insertTaskRows(db, { ...task, steps: [...task.steps] });
          await addProgress(db, id, task.current);
        }
      }
      await db.execAsync(`PRAGMA user_version = ${MIGRATIONS.length}`);
    });
  }

  // Geri alma süresi dolmadan uygulama kapandıysa silme burada tamamlanır.
  await purgeDeletedTasks(db);
}
