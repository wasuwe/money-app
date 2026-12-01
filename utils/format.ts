const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];
const THAI_MONTHS_SHORT = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** สตางค์ → "1,250.00" */
export function formatMoney(satang: number): string {
  const sign = satang < 0 ? '-' : '';
  const abs = Math.abs(satang);
  const baht = Math.floor(abs / 100).toLocaleString('en-US');
  return `${sign}${baht}.${pad(abs % 100)}`;
}

/**
 * ข้อความที่ผู้ใช้พิมพ์ → สตางค์ (จำนวนเต็ม)
 * คืน null ถ้าไม่ใช่จำนวนเงินที่ถูกต้อง หรือ <= 0
 */
export function parseAmountToSatang(input: string): number | null {
  const s = input.replace(/[,\s฿]/g, '');
  if (!/^\d+(\.\d{0,2})?$/.test(s)) return null;
  const [whole, frac = ''] = s.split('.');
  const satang = Number(whole) * 100 + Number(frac.padEnd(2, '0'));
  return Number.isSafeInteger(satang) && satang > 0 ? satang : null;
}

/** Date → 'YYYY-MM-DD' ตามเวลาเครื่อง */
export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Date → 'YYYY-MM' */
export function toMonthKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/** 'YYYY-MM' + n เดือน */
export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  return toMonthKey(new Date(y, m - 1 + n, 1));
}

/** 'YYYY-MM' → "ธันวาคม 2569" */
export function formatMonthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${THAI_MONTHS[m - 1]} ${y + 543}`;
}

/** 'YYYY-MM-DD' → "1 ธ.ค. 69" */
export function formatDateShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${THAI_MONTHS_SHORT[m - 1]} ${String(y + 543).slice(-2)}`;
}

/** เลื่อนวันที่ 'YYYY-MM-DD' ไป n วัน */
export function addDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return toISODate(new Date(y, m - 1, d + n));
}
