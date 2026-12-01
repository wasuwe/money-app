import type { SQLiteDatabase } from 'expo-sqlite';

const LATEST_VERSION = 1;

/** เรียกจาก SQLiteProvider onInit — อัปเกรดตารางตาม PRAGMA user_version */
export async function migrateDb(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= LATEST_VERSION) return;

  if (version === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS transactions (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        type       TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
        amount     INTEGER NOT NULL CHECK (amount > 0),
        category   TEXT    NOT NULL,
        note       TEXT,
        date       TEXT    NOT NULL,
        source     TEXT    NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'slip')),
        slip_ref   TEXT    UNIQUE,
        created_at TEXT    NOT NULL DEFAULT (datetime('now'))
      );
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions (date);
    `);
    version = 1;
  }

  await db.execAsync(`PRAGMA user_version = ${LATEST_VERSION}`);
}
