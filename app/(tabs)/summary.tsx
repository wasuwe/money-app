import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { MonthSwitcher } from '@/components/MonthSwitcher';
import { TypeToggle } from '@/components/TypeToggle';
import { getCategory, type TxType } from '@/constants/categories';
import { theme } from '@/constants/theme';
import { categoryTotals } from '@/db/transactions';
import { formatMoney, toMonthKey } from '@/utils/format';

export default function SummaryScreen() {
  const db = useSQLiteContext();
  const [month, setMonth] = useState(() => toMonthKey(new Date()));
  const [type, setType] = useState<TxType>('expense');
  const [rows, setRows] = useState<{ category: string; total: number }[]>([]);

  useFocusEffect(
    useCallback(() => {
      categoryTotals(db, month, type).then(setRows);
    }, [db, month, type])
  );

  const grand = rows.reduce((sum, r) => sum + r.total, 0);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={rows}
      keyExtractor={(r) => r.category}
      ListHeaderComponent={
        <View style={styles.header}>
          <MonthSwitcher month={month} onChange={setMonth} />
          <TypeToggle value={type} onChange={setType} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              {type === 'expense' ? 'รายจ่ายทั้งหมด' : 'รายรับทั้งหมด'}
            </Text>
            <Text
              style={[styles.totalValue, { color: type === 'expense' ? theme.expense : theme.income }]}>
              ฿{formatMoney(grand)}
            </Text>
          </View>
        </View>
      }
      renderItem={({ item }) => {
        const cat = getCategory(item.category);
        const pct = grand > 0 ? (item.total / grand) * 100 : 0;
        return (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.emoji}>{cat.emoji}</Text>
              <Text style={styles.label}>{cat.label}</Text>
              <Text style={styles.amount}>{formatMoney(item.total)}</Text>
              <Text style={styles.pct}>{pct.toFixed(0)}%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${pct}%`, backgroundColor: cat.color }]} />
            </View>
          </View>
        );
      }}
      ListEmptyComponent={
        <Text style={styles.empty}>
          ยังไม่มี{type === 'expense' ? 'รายจ่าย' : 'รายรับ'}ในเดือนนี้
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  content: { padding: 16, gap: 10 },
  header: { gap: 12, marginBottom: 4 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { color: theme.muted, fontSize: 14 },
  totalValue: { fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  card: {
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emoji: { fontSize: 20 },
  label: { flex: 1, fontSize: 15, fontWeight: '600', color: theme.text },
  amount: { fontSize: 15, fontWeight: '700', color: theme.text, fontVariant: ['tabular-nums'] },
  pct: { width: 44, textAlign: 'right', color: theme.muted, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 4, backgroundColor: theme.border, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4 },
  empty: { textAlign: 'center', color: theme.muted, paddingTop: 40 },
});
