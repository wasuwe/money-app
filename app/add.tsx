import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { TypeToggle } from '@/components/TypeToggle';
import { categoriesOf, type TxType } from '@/constants/categories';
import { theme } from '@/constants/theme';
import { addTransaction, slipExists } from '@/db/transactions';
import { useSlipReader } from '@/hooks/useSlipReader';
import { addDays, formatDateShort, formatMoney, parseAmountToSatang, toISODate } from '@/utils/format';

export default function AddScreen() {
  const db = useSQLiteContext();
  const today = toISODate(new Date());

  const [type, setType] = useState<TxType>('expense');
  const [amountText, setAmountText] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [slipRef, setSlipRef] = useState<string | null>(null);
  const [slipInfo, setSlipInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const { pickAndRead, reading } = useSlipReader();

  const categories = categoriesOf(type);

  function changeType(t: TxType) {
    setType(t);
    setCategory(null); // หมวดของอีกประเภทใช้ร่วมกันไม่ได้
  }

  async function readSlip() {
    setError(null);
    try {
      const slip = await pickAndRead();
      if (!slip) return;

      if (slip.ref && (await slipExists(db, slip.ref))) {
        setError('สลิปนี้ถูกบันทึกไปแล้ว');
        return;
      }

      const found: string[] = [];
      if (slip.amount !== null) {
        setAmountText(formatMoney(slip.amount).replace(/,/g, ''));
        found.push('จำนวนเงิน');
      }
      if (slip.date) {
        setDate(slip.date);
        found.push(slip.dateFromPhoto ? 'วันที่ (จากเวลาของรูป)' : 'วันที่');
      }
      setSlipRef(slip.ref);

      setSlipInfo(
        found.length > 0
          ? `อ่านได้: ${found.join(', ')} — กรุณาตรวจและเลือกหมวด`
          : 'อ่านค่าจากสลิปไม่ได้ กรุณากรอกเอง'
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'อ่านสลิปไม่สำเร็จ');
    }
  }

  async function save() {
    const amount = parseAmountToSatang(amountText);
    if (amount === null) return setError('กรุณาใส่จำนวนเงินที่มากกว่า 0 (ทศนิยมไม่เกิน 2 ตำแหน่ง)');
    if (!category) return setError('กรุณาเลือกหมวด');

    setSaving(true);
    try {
      await addTransaction(db, {
        type,
        amount,
        category,
        note,
        date,
        source: slipRef ? 'slip' : 'manual',
        slipRef,
      });
      router.back();
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      setError(msg.includes('UNIQUE') ? 'สลิปนี้ถูกบันทึกไปแล้ว' : 'บันทึกไม่สำเร็จ');
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable style={styles.slipBtn} onPress={readSlip} disabled={reading}>
          {reading ? (
            <ActivityIndicator color={theme.primary} />
          ) : (
            <Text style={styles.slipText}>🧾 อ่านจากสลิป</Text>
          )}
        </Pressable>
        {slipInfo ? <Text style={styles.info}>{slipInfo}</Text> : null}

        <TypeToggle value={type} onChange={changeType} />

        <View style={styles.amountBox}>
          <Text style={styles.currency}>฿</Text>
          <TextInput
            style={[styles.amountInput, { color: type === 'income' ? theme.income : theme.expense }]}
            value={amountText}
            onChangeText={(t) => {
              setAmountText(t);
              setError(null);
            }}
            placeholder="0.00"
            placeholderTextColor={theme.border}
            keyboardType="decimal-pad"
            autoFocus
          />
        </View>

        <Text style={styles.label}>หมวด</Text>
        <View style={styles.grid}>
          {categories.map((c) => {
            const active = c.key === category;
            return (
              <Pressable
                key={c.key}
                onPress={() => {
                  setCategory(c.key);
                  setError(null);
                }}
                style={[
                  styles.catBtn,
                  active && { borderColor: c.color, backgroundColor: c.color + '1A' },
                ]}>
                <Text style={styles.catEmoji}>{c.emoji}</Text>
                <Text style={styles.catLabel} numberOfLines={1}>
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>วันที่</Text>
        <View style={styles.dateRow}>
          <Pressable style={styles.dateBtn} onPress={() => setDate(addDays(date, -1))}>
            <Text style={styles.dateArrow}>‹</Text>
          </Pressable>
          <Text style={styles.dateText}>
            {formatDateShort(date)}
            {date === today ? ' (วันนี้)' : ''}
          </Text>
          <Pressable
            style={styles.dateBtn}
            disabled={date >= today}
            onPress={() => setDate(addDays(date, 1))}>
            <Text style={[styles.dateArrow, date >= today && { color: theme.border }]}>›</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>โน้ต (ไม่บังคับ)</Text>
        <TextInput
          style={styles.noteInput}
          value={note}
          onChangeText={setNote}
          placeholder="เช่น ข้าวกลางวัน"
          placeholderTextColor={theme.muted}
          maxLength={100}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          style={({ pressed }) => [styles.saveBtn, (pressed || saving) && { opacity: 0.7 }]}
          onPress={save}
          disabled={saving}>
          <Text style={styles.saveText}>บันทึก</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  slipBtn: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.primary,
    borderRadius: theme.radius,
    paddingVertical: 12,
    alignItems: 'center',
  },
  slipText: { color: theme.primary, fontWeight: '700', fontSize: 15 },
  info: { color: theme.primary, fontSize: 13 },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 16,
  },
  currency: { fontSize: 28, color: theme.muted, marginRight: 8 },
  amountInput: {
    flex: 1,
    fontSize: 36,
    fontWeight: '800',
    paddingVertical: 12,
    fontVariant: ['tabular-nums'],
  },
  label: { color: theme.muted, fontSize: 13, fontWeight: '600', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: {
    width: '23%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: theme.border,
    backgroundColor: theme.card,
    gap: 4,
  },
  catEmoji: { fontSize: 22 },
  catLabel: { fontSize: 12, color: theme.text },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
  },
  dateBtn: { paddingHorizontal: 18, paddingVertical: 8 },
  dateArrow: { fontSize: 26, color: theme.primary },
  dateText: { flex: 1, textAlign: 'center', fontSize: 16, color: theme.text, fontWeight: '600' },
  noteInput: {
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.text,
  },
  error: { color: theme.expense, fontSize: 14 },
  saveBtn: {
    backgroundColor: theme.primary,
    borderRadius: theme.radius,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
