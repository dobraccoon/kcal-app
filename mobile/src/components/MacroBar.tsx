import { View, Text, StyleSheet } from 'react-native';
import { fmt, COLORS } from '../utils/format';

interface Props { label: string; value: number; goal?: number | null; color: string; }

export default function MacroBar({ label, value, goal, color }: Props) {
  const pct = goal ? Math.min(value / goal, 1) : 1;
  const over = goal ? value > goal : false;

  return (
    <View style={s.row}>
      <Text style={s.label}>{label}</Text>
      <View style={s.barBg}>
        <View style={[s.barFill, { width: `${pct * 100}%`, backgroundColor: over ? COLORS.danger : color }]} />
      </View>
      <Text style={s.val}>{fmt(value)}{goal ? `/${fmt(goal)}` : ''}g</Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  label: { fontSize: 11, color: COLORS.textSec, width: 48 },
  barBg: { flex: 1, height: 5, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  val: { fontSize: 11, fontWeight: '600', width: 72, textAlign: 'right', color: COLORS.text },
});
