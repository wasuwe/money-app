import { Pressable, StyleSheet, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { getCategory } from '@/constants/categories';
import { theme } from '@/constants/theme';
import type { Transaction } from '@/db/transactions';
import { formatMoney } from '@/utils/format';

type Props = {
  tx: Transaction;
  onDelete: (tx: Transaction) => void;
};

export function TransactionItem({ tx, onDelete }: Props) {
  const cat = getCategory(tx.category);
  const isIncome = tx.type === 'income';

  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(_p, _t, methods) => (
        <Pressable
          accessibilityLabel="ลบรายการ"
          style={styles.deleteBtn}
          onPress={() => {
            methods.close();
            onDelete(tx);
          }}>
          <Text style={styles.deleteText}>ลบ</Text>
        </Pressable>
      )}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: cat.color + '22' }]}>
          <Text style={styles.emoji}>{cat.emoji}</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {cat.label}
            {tx.source === 'slip' ? '  🧾' : ''}
          </Text>
          {tx.note ? (
            <Text style={styles.note} numberOfLines={1}>
              {tx.note}
            </Text>
          ) : null}
        </View>
        <Text style={[styles.amount, { color: isIncome ? theme.income : theme.expense }]}>
          {isIncome ? '+' : '−'}
          {formatMoney(tx.amount)}
        </Text>
      </View>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 20 },
  body: { flex: 1 },
  title: { fontSize: 16, color: theme.text, fontWeight: '600' },
  note: { fontSize: 13, color: theme.muted, marginTop: 2 },
  amount: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  deleteBtn: {
    backgroundColor: theme.expense,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
  },
  deleteText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
