/**
 * แยกค่าจากข้อความที่ OCR อ่านได้จากสลิปโอนเงิน
 *
 * OCR ในเครื่อง (ML Kit) อ่านภาษาไทยไม่ได้ จึงอาศัยรูปแบบตัวเลข/อักษรอังกฤษเท่านั้น
 * ฟังก์ชันนี้ไม่แตะรูป รับแค่ข้อความ จึงทดสอบด้วย unit test ได้ง่าย
 */

export type SlipData = {
  amount: number | null; // สตางค์
  date: string | null; // YYYY-MM-DD
  ref: string | null;
};

const EN_MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

// จำนวนเงิน: 1,250.00 / 350.00 — ต้องมีทศนิยม 2 ตำแหน่ง และไม่ติดกับตัวเลข/จุดอื่น (กันวันที่ 01.12.2026)
const AMOUNT_RE = /(?<![\d.,])(\d{1,3}(?:,\d{3})+|\d+)\.(\d{2})(?![\d.])/g;
const CURRENCY_RE = /(THB|baht|฿)/i;

export function parseSlip(lines: string[]): SlipData {
  return {
    amount: findAmount(lines),
    date: findDate(lines.join('\n')),
    ref: findRef(lines),
  };
}

export function findAmount(lines: string[]): number | null {
  const candidates: { satang: number; nearCurrency: boolean }[] = [];

  lines.forEach((line, i) => {
    const context = [lines[i - 1], line, lines[i + 1]].filter(Boolean).join(' ');
    for (const m of line.matchAll(AMOUNT_RE)) {
      const satang = Number(m[1].replace(/,/g, '')) * 100 + Number(m[2]);
      if (satang > 0 && Number.isSafeInteger(satang)) {
        candidates.push({ satang, nearCurrency: CURRENCY_RE.test(context) });
      }
    }
  });

  if (candidates.length === 0) return null;
  // ตัวที่อยู่ใกล้คำว่า THB/Baht ก่อน ไม่มีก็เอาตัวแรก (ยอดโอนมักขึ้นก่อนค่าธรรมเนียม)
  return (candidates.find((c) => c.nearCurrency) ?? candidates[0]).satang;
}

/** ปี 2 หรือ 4 หลัก (ค.ศ. หรือ พ.ศ.) → ค.ศ. 4 หลัก */
function normalizeYear(y: number): number {
  if (y < 100) y = y >= 50 ? 2500 + y : 2000 + y; // 69 → 2569 (พ.ศ.), 26 → 2026
  if (y > 2400) y -= 543;
  return y;
}

function makeDate(y: number, m: number, d: number): string | null {
  const year = normalizeYear(y);
  const dt = new Date(year, m - 1, d);
  if (dt.getFullYear() !== year || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  if (year < 2000 || year > 2100) return null;
  return `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function findDate(text: string): string | null {
  // 2026-12-01
  let m = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (m) {
    const r = makeDate(+m[1], +m[2], +m[3]);
    if (r) return r;
  }
  // 01 Dec 2026 / 1 Dec 26 / 01-Dec-2026
  m = text.match(/\b(\d{1,2})[\s-]+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?[\s-]+(\d{2,4})\b/i);
  if (m) {
    const r = makeDate(+m[3], EN_MONTHS[m[2].toLowerCase()], +m[1]);
    if (r) return r;
  }
  // 01/12/2026, 01/12/69, 01.12.2569
  m = text.match(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{2}|\d{4})\b/);
  if (m) {
    const r = makeDate(+m[3], +m[2], +m[1]);
    if (r) return r;
  }
  return null;
}

/** เลขอ้างอิง: ตัวอักษร+ตัวเลขติดกันยาว ≥ 12 ตัว มีตัวเลขอย่างน้อย 8 ตัว — เลือกตัวที่ยาวที่สุด */
export function findRef(lines: string[]): string | null {
  let best: string | null = null;
  for (const line of lines) {
    for (const token of line.split(/[\s:]+/)) {
      const t = token.trim();
      if (!/^[A-Za-z0-9]{12,}$/.test(t)) continue;
      if ((t.match(/\d/g) ?? []).length < 8) continue;
      if (!best || t.length > best.length) best = t;
    }
  }
  return best ? best.toUpperCase() : null;
}
