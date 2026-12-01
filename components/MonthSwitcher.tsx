import { Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { addMonths, formatMonthLabel } from '@/utils/format';

type Props = {
  month: string; // YYYY-MM
  onChange: (month: string) => void;
};

export function MonthSwitcher({ month, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel="เดือนก่อนหน้า"
        hitSlop={12}
        onPress={() => onChange(addMonths(month, -1))}
        style={styles.btn}>
        <Text style={styles.arrow}>‹</Text>
      </Pressable>
      <Text style={styles.label}>{formatMonthLabel(month)}</Text>
      <Pressable
        accessibilityLabel="เดือนถัดไป"
        hitSlop={12}
        onPress={() => onChange(addMonths(month, 1))}
        style={styles.btn}>
        <Text style={styles.arrow}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  btn: { paddingHorizontal: 16, paddingVertical: 4 },
  arrow: { fontSize: 28, color: theme.primary, fontWeight: '600' },
  label: { fontSize: 18, fontWeight: '700', color: theme.text },
});
