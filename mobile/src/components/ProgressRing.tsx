import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../utils/format';

interface Props {
  value: number; max: number; size?: number; stroke?: number;
  color?: string; over?: boolean; label: string; sublabel?: string;
}

export default function ProgressRing({ value, max, size = 110, stroke = 10, color = COLORS.brand, over, label, sublabel }: Props) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);

  return (
    <View style={{ width: size, height: size, position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={COLORS.border} strokeWidth={stroke} />
        <Circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={over ? COLORS.danger : color}
          strokeWidth={stroke}
          strokeDasharray={`${pct * circ} ${circ}`}
          strokeLinecap="round"
        />
      </Svg>
      <Text style={{ fontSize: size > 100 ? 20 : 15, fontWeight: '700', color: over ? COLORS.danger : COLORS.text }}>{label}</Text>
      {sublabel && <Text style={{ fontSize: 11, color: COLORS.textSec }}>{sublabel}</Text>}
    </View>
  );
}
