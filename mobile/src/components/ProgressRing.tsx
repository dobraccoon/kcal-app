import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useColors } from '../hooks/useColors';

interface Props {
  value: number; max: number; size?: number; stroke?: number;
  color?: string; over?: boolean; label: string; sublabel?: string;
}

export default function ProgressRing({ value, max, size = 110, stroke = 10, color, over, label, sublabel }: Props) {
  const c = useColors();
  const ringColor = color ?? c.brand;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / (max || 1), 1);

  return (
    <View style={{ width: size, height: size, position: 'relative', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c.border} strokeWidth={stroke} />
        <Circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={over ? c.danger : ringColor}
          strokeWidth={stroke}
          strokeDasharray={`${pct * circ} ${circ}`}
          strokeLinecap="round"
        />
      </Svg>
      <Text style={{ fontSize: size > 100 ? 20 : 15, fontWeight: '700', color: over ? c.danger : c.text }}>{label}</Text>
      {sublabel && <Text style={{ fontSize: 11, color: c.textSec }}>{sublabel}</Text>}
    </View>
  );
}
