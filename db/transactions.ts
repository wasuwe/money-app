import type { SQLiteDatabase } from 'expo-sqlite';

import type { TxType } from '@/constants/categories';

export type Transaction = {
  id: number;
  type: TxType;
  amount: number; // สตางค์
  category: string;
  note: string | null;
  date: string; // YYYY-MM-DD
  source: 'manual' | 'slip';
  slip_ref: string | null;
  created_at: string;
};

export type NewTransaction = {
  type: TxType;
  amount: number;
  category: string;
  note?: string | null;
  date: string;
  source?: 'manual' | 'slip';
  slipRef?: string | null;
};

export async function addTransaction(db: SQLiteDatabase, tx: NewTransaction): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO transactions (type, amount, category, note, date, source, slip_ref)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    tx.type,
    tx.amount,
    tx.category,
    tx.note?.trim() || null,
    tx.date,
    tx.source ?? 'manual',
    tx.slipRef ?? null
  );
  return result.lastInsertRowId;
}

export async function deleteTransaction(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
}

export function listByMonth(db: SQLiteDatabase, month: string): Promise<Transaction[]> {
  return db.getAllAsync<Transaction>(
    `SELECT * FROM transactions
     WHERE substr(date, 1, 7) = ?
     ORDER BY date DESC, id DESC`,
    month
  );
}

export async function monthTotals(
  db: SQLiteDatabase,
  month: string
): Promise<{ income: number; expense: number; balance: number }> {
  const row = await db.getFirstAsync<{ income: number; expense: number }>(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income'  THEN amount END), 0) AS income,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS expense
     FROM transactions
     WHERE substr(date, 1, 7) = ?`,
    month
  );
  const income = row?.income ?? 0;
  const expense = row?.expense ?? 0;
  return { income, expense, balance: income - expense };
}

export function categoryTotals(
  db: SQLiteDatabase,
  month: string,
  type: TxType
): Promise<{ category: string; total: number }[]> {
  return db.getAllAsync<{ category: string; total: number }>(
    `SELECT category, SUM(amount) AS total
     FROM transactions
     WHERE substr(date, 1, 7) = ? AND type = ?
     GROUP BY category
     ORDER BY total DESC`,
    month,
    type
  );
}

/** มีสลิปเลขอ้างอิงนี้บันทึกไว้แล้วหรือยัง */
export async function slipExists(db: SQLiteDatabase, slipRef: string): Promise<boolean> {
  const row = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM transactions WHERE slip_ref = ?',
    slipRef
  );
  return (row?.n ?? 0) > 0;
}
