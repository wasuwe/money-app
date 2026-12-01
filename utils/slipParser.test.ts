import { describe, expect, it } from '@jest/globals';

import { findAmount, findDate, findRef, parseSlip } from './slipParser';

// ข้อความจำลองผลจาก ML Kit: ภาษาไทยจะกลายเป็นตัวอักษรเพี้ยน เหลือตัวเลข/อังกฤษ
describe('parseSlip', () => {
  it('อ่านสลิปแบบมีชื่อเดือนอังกฤษ', () => {
    const lines = [
      'Nsaulduaa',
      '01 Dec 2026 14:32',
      'MR. SOMCHAI JAIDEE',
      'xxx-x-x1234-x',
      'Ref No. 015335143519ATF09112',
      '1,250.00 THB',
      'Fee 0.00 THB',
    ];
    expect(parseSlip(lines)).toEqual({
      amount: 125000,
      date: '2026-12-01',
      ref: '015335143519ATF09112',
    });
  });

  it('อ่านปี พ.ศ. 2 หลัก (เดือนไทยอ่านไม่ออก ใช้รูปแบบ dd/mm/yy)', () => {
    expect(findDate('wiu 01/12/69 - 09:15')).toBe('2026-12-01');
  });

  it('คืน null เมื่อเดือนเป็นภาษาไทย (OCR อ่านไม่ได้)', () => {
    expect(findDate('1 s.A. 69 14:32')).toBeNull();
  });
});

describe('findAmount', () => {
  it('ข้าม 0.00 และเลือกตัวที่ใกล้ THB', () => {
    expect(findAmount(['0.00', 'balance 9,999.99', '350.00', 'THB'])).toBe(35000);
  });

  it('ไม่นับวันที่แบบจุดเป็นจำนวนเงิน', () => {
    expect(findAmount(['01.12.2026', '89.50'])).toBe(8950);
  });

  it('ไม่มีจำนวนเงินคืน null', () => {
    expect(findAmount(['hello', '14:32'])).toBeNull();
  });
});

describe('findDate', () => {
  it.each([
    ['2026-12-01', '2026-12-01'],
    ['1 Dec 26', '2026-12-01'],
    ['01-Dec-2569', '2026-12-01'],
    ['31/02/2026', null],
  ])('%s → %s', (input, expected) => {
    expect(findDate(input)).toBe(expected);
  });
});

describe('findRef', () => {
  it('ไม่เอาเลขบัญชีที่มีขีด/ตัว x', () => {
    expect(findRef(['xxx-x-x1234-x', '2026120112345678'])).toBe('2026120112345678');
  });

  it('ไม่มีเลขอ้างอิงคืน null', () => {
    expect(findRef(['1,250.00', 'ABCDEFGHIJKLMN'])).toBeNull();
  });
});
