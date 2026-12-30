import type { SQLiteDatabase } from 'expo-sqlite';

import { seedDemo } from './demo';
import { purgeDeletedTasks } from './tasks';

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
  // Üç görev türü: CHECK ve NOT NULL değiştiği için tablo yeniden kurulur.
  `
  CREATE TABLE tasks_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL CHECK (kind IN ('todo', 'counter', 'goal')),
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    target INTEGER NOT NULL CHECK (target > 0),
    due_date TEXT,
    daily_multiple INTEGER NOT NULL DEFAULT 0,
    done_at TEXT,
    deleted_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  INSERT INTO tasks_new (id, kind, title, description, category, target, due_date, done_at, deleted_at, created_at)
  SELECT id, CASE kind WHEN 'steps' THEN 'todo' ELSE 'goal' END, title, description, category, target, due_date,
    CASE WHEN kind = 'steps' AND NOT EXISTS (SELECT 1 FROM steps s WHERE s.task_id = tasks.id AND s.done_at IS NULL)
      THEN (SELECT MAX(s.done_at) FROM steps s WHERE s.task_id = tasks.id) END,
    deleted_at, created_at
  FROM tasks;

  DROP TABLE tasks;
  ALTER TABLE tasks_new RENAME TO tasks;
  `,
  `
  ALTER TABLE tasks ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0;
  `,
  // Sayaçta haftada hedeflenen gün sayısı; 0 hedef yok demek.
  `
  ALTER TABLE tasks ADD COLUMN weekly_target INTEGER NOT NULL DEFAULT 0;
  `,
  // Kategoriler artık kullanıcının yönettiği listeler; görevdeki category sütunu liste adını tutar.
  `
  CREATE TABLE lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  INSERT INTO lists (name) VALUES ('Personal'), ('Work'), ('Health'), ('Education');
  INSERT OR IGNORE INTO lists (name) SELECT DISTINCT category FROM tasks;
  `,
];

export async function initDatabase(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL');
  // Tablo yeniden kurulurken eski tablonun silinmesi adımları ve notları da silmesin.
  await db.execAsync('PRAGMA foreign_keys = OFF');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = row?.user_version ?? 0;

  if (version < MIGRATIONS.length) {
    await db.withTransactionAsync(async () => {
      for (const migration of MIGRATIONS.slice(version)) await db.execAsync(migration);
      await db.execAsync(`PRAGMA user_version = ${MIGRATIONS.length}`);
    });
  }

  // SQLite yabancı anahtarları varsayılan olarak denetlemez, her bağlantıda açılması gerekir.
  await db.execAsync('PRAGMA foreign_keys = ON');

  // Test verisi yalnızca geliştirme sürümünde.
  if (__DEV__) await seedDemo(db);

  // Geri alma süresi dolmadan uygulama kapandıysa silme burada tamamlanır.
  await purgeDeletedTasks(db);
}
