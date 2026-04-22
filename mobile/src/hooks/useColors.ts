import { useTheme } from '../store/theme';
import { COLORS, DARK_COLORS, type Colors } from '../utils/format';

export type { Colors };

export function useColors(): Colors {
  const { resolved } = useTheme();
  return resolved === 'dark' ? DARK_COLORS : COLORS;
}
