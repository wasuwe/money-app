import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

import { parseSlip, type SlipData } from '@/utils/slipParser';

export type SlipResult = SlipData & { dateFromPhoto: boolean };

/** EXIF "2026:12:01 14:32:10" → "2026-12-01" */
function dateFromExif(exif: Record<string, unknown> | null | undefined): string | null {
  const raw = exif?.DateTimeOriginal ?? exif?.DateTime ?? exif?.DateTimeDigitized;
  if (typeof raw !== 'string') return null;
  const m = raw.match(/^(\d{4})[:-](\d{2})[:-](\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/** เลือกรูปสลิป → OCR ในเครื่อง → แยกค่า */
export function useSlipReader() {
  const [reading, setReading] = useState(false);

  async function pickAndRead(): Promise<SlipResult | null> {
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      exif: true,
      quality: 1,
    });
    if (picked.canceled || picked.assets.length === 0) return null;
    const asset = picked.assets[0];

    setReading(true);
    try {
      // import แบบ lazy: ถ้ารันใน Expo Go (ไม่มี native module) จะโยน error ที่นี่แทนการพังทั้งแอป
      let extractor: typeof import('expo-text-extractor');
      try {
        extractor = await import('expo-text-extractor');
      } catch {
        throw new Error('อ่านสลิปต้องใช้ development build (ใช้ใน Expo Go ไม่ได้)');
      }
      if (!extractor.isSupported) throw new Error('เครื่องนี้ไม่รองรับการอ่านข้อความจากรูป');

      const lines = await extractor.extractTextFromImage(asset.uri);
      const parsed = parseSlip(lines);

      if (!parsed.date) {
        const fallback = dateFromExif(asset.exif);
        return { ...parsed, date: fallback, dateFromPhoto: fallback !== null };
      }
      return { ...parsed, dateFromPhoto: false };
    } finally {
      setReading(false);
    }
  }

  return { pickAndRead, reading };
}
