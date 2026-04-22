import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColors } from '../hooks/useColors';

const MEAL_COLORS: Record<string, string> = {
  breakfast: '#F0B87A',
  lunch: '#7AB87F',
  dinner: '#7A9BB8',
  snack: '#B88AC4',
};

interface Props { type: string; size?: 'sm' | 'md'; }

export default function MealChip({ type, size = 'md' }: Props) {
  const { t } = useTranslation();
  const colors = useColors();
  const chipColor = MEAL_COLORS[type] ?? '#9A968D';
  const sm = size === 'sm';
  return (
    <View style={[s.chip, {
      backgroundColor: chipColor + '33',
      paddingHorizontal: sm ? 8 : 10,
      paddingVertical: sm ? 2 : 4,
    }]}>
      <View style={[s.dot, { backgroundColor: chipColor }]} />
      <Text style={[s.label, { fontSize: sm ? 11 : 12, color: colors.text }]}>
        {t(`meals.${type}`)}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontWeight: '600', letterSpacing: 0.2 },
});
