import type { SQLiteDatabase } from 'expo-sqlite';

export async function getLists(db: SQLiteDatabase) {
  const rows = await db.getAllAsync<{ name: string }>('SELECT name FROM lists ORDER BY id');
  return rows.map((row) => row.name);
}

export async function addList(db: SQLiteDatabase, name: string) {
  await db.runAsync('INSERT OR IGNORE INTO lists (name) VALUES (?)', name);
}

// Görevler silinmez, kalan ilk listeye taşınır. Son liste silinemez.
export function deleteList(db: SQLiteDatabase, name: string) {
  return db.withTransactionAsync(async () => {
    const fallback = (await getLists(db)).find((item) => item !== name);
    if (fallback === undefined) return;
    await db.runAsync('UPDATE tasks SET category = ? WHERE category = ?', fallback, name);
    await db.runAsync('DELETE FROM lists WHERE name = ?', name);
  });
}
