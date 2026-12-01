import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import { MonthSwitcher } from '@/components/MonthSwitcher';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionItem } from '@/components/TransactionItem';
import { theme } from '@/constants/theme';
import {
  deleteTransaction,
  listByMonth,
  monthTotals,
  type Transaction,
} from '@/db/transactions';
import { formatDateShort, toMonthKey } from '@/utils/format';

export default function TransactionsScreen() {
  const db = useSQLiteContext();
  const [month, setMonth] = useState(() => toMonthKey(new Date()));
  const [items, setItems] = useState<Transaction[]>([]);
  const [totals, setTotals] = useState({ income: 0, expense: 0, balance: 0 });

  const load = useCallback(async () => {
    const [list, sums] = await Promise.all([listByMonth(db, month), monthTotals(db, month)]);
    setItems(list);
    setTotals(sums);
  }, [db, month]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const sections = useMemo(() => {
    const byDate = new Map<string, Transaction[]>();
    for (const tx of items) {
      const group = byDate.get(tx.date);
      if (group) group.push(tx);
      else byDate.set(tx.date, [tx]);
    }
    return [...byDate].map(([date, data]) => ({ title: date, data }));
  }, [items]);

  async function handleDelete(tx: Transaction) {
    await deleteTransaction(db, tx.id);
    load();
  }

  return (
    <View style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(tx) => String(tx.id)}
        contentContainerStyle={styles.content}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <MonthSwitcher month={month} onChange={setMonth} />
            <SummaryCard {...totals} />
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionTitle}>{formatDateShort(section.title)}</Text>
        )}
        renderItem={({ item }) => <TransactionItem tx={item} onDelete={handleDelete} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={styles.emptyTitle}>ยังไม่มีรายการในเดือนนี้</Text>
            <Text style={styles.emptyText}>กดปุ่ม + เพื่อเพิ่มรายการแรก</Text>
          </View>
        }
      />
      <Pressable
        accessibilityLabel="เพิ่มรายการ"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.8 }]}
        onPress={() => router.push('/add')}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  content: { paddingBottom: 100 },
  header: { padding: 16, gap: 8 },
  sectionTitle: {
    color: theme.muted,
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  separator: { height: 1, backgroundColor: theme.border, marginLeft: 68 },
  empty: { alignItems: 'center', paddingTop: 48, gap: 6 },
  emptyEmoji: { fontSize: 44 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: theme.text },
  emptyText: { color: theme.muted },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 34, fontWeight: '500' },
});
