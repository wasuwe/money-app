export type TxType = 'income' | 'expense';

export type Category = {
  key: string;
  label: string;
  emoji: string;
  color: string;
};

export const EXPENSE_CATEGORIES: Category[] = [
  { key: 'food', label: 'อาหาร', emoji: '🍜', color: '#F97316' },
  { key: 'transport', label: 'เดินทาง', emoji: '🚗', color: '#3B82F6' },
  { key: 'shopping', label: 'ช้อปปิ้ง', emoji: '🛍️', color: '#EC4899' },
  { key: 'bills', label: 'บิล/ค่าน้ำไฟ', emoji: '💡', color: '#EAB308' },
  { key: 'health', label: 'สุขภาพ', emoji: '💊', color: '#14B8A6' },
  { key: 'entertainment', label: 'บันเทิง', emoji: '🎬', color: '#8B5CF6' },
  { key: 'other_expense', label: 'อื่นๆ', emoji: '📦', color: '#64748B' },
];

export const INCOME_CATEGORIES: Category[] = [
  { key: 'salary', label: 'เงินเดือน', emoji: '💼', color: '#16A34A' },
  { key: 'side_job', label: 'งานเสริม', emoji: '🛠️', color: '#0EA5E9' },
  { key: 'received', label: 'ได้รับ', emoji: '🎁', color: '#D946EF' },
  { key: 'other_income', label: 'อื่นๆ', emoji: '💰', color: '#64748B' },
];

export function categoriesOf(type: TxType): Category[] {
  return type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

const ALL = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
const UNKNOWN: Category = { key: 'unknown', label: 'ไม่ทราบหมวด', emoji: '❔', color: '#94A3B8' };

export function getCategory(key: string): Category {
  return ALL.find((c) => c.key === key) ?? UNKNOWN;
}
