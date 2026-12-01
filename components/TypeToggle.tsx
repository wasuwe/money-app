import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TxType } from '@/constants/categories';
import { theme } from '@/constants/theme';

const OPTIONS: { value: TxType; label: string; color: string }[] = [
  { value: 'expense', label: 'รายจ่าย', color: theme.expense },
  { value: 'income', label: 'รายรับ', color: theme.income },
];

type Props = { value: TxType; onChange: (v: TxType) => void };

export function TypeToggle({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      {OPTIONS.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.btn, active && { backgroundColor: o.color }]}>
            <Text style={[styles.text, active && styles.activeText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: theme.border,
    borderRadius: 12,
    padding: 4,
  },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  text: { fontSize: 15, fontWeight: '600', color: theme.muted },
  activeText: { color: '#fff' },
});
