import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { formatMoney } from '@/utils/format';

type Props = { income: number; expense: number; balance: number };

export function SummaryCard({ income, expense, balance }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.caption}>คงเหลือ</Text>
      <Text style={[styles.balance, { color: balance < 0 ? theme.expense : theme.text }]}>
        ฿{formatMoney(balance)}
      </Text>
      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.caption}>รายรับ</Text>
          <Text style={[styles.value, { color: theme.income }]}>+{formatMoney(income)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.col}>
          <Text style={styles.caption}>รายจ่าย</Text>
          <Text style={[styles.value, { color: theme.expense }]}>−{formatMoney(expense)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  caption: { color: theme.muted, fontSize: 13 },
  balance: { fontSize: 30, fontWeight: '800', fontVariant: ['tabular-nums'], marginTop: 2 },
  row: { flexDirection: 'row', marginTop: 14 },
  col: { flex: 1 },
  divider: { width: 1, backgroundColor: theme.border, marginHorizontal: 12 },
  value: { fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'], marginTop: 2 },
});
