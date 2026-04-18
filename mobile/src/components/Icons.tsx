import Svg, { Path, Circle, Rect } from 'react-native-svg';

type P = { color?: string; size?: number };

export const IconHome = ({ color = 'currentColor', size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1v-9z"
      stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
  </Svg>
);

export const IconChart = ({ color = 'currentColor', size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2"
      stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
  </Svg>
);

export const IconDish = ({ color = 'currentColor', size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 12a9 9 0 0118 0" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
    <Path d="M2 12h20M5 16h14" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
  </Svg>
);

export const IconUser = ({ color = 'currentColor', size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="1.8"/>
    <Path d="M4 21a8 8 0 0116 0" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
  </Svg>
);

export const IconPlus = ({ color = 'currentColor', size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2" strokeLinecap="round"/>
  </Svg>
);

export const IconSearch = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth="2"/>
    <Path d="M20 20l-3.5-3.5" stroke={color} strokeWidth="2" strokeLinecap="round"/>
  </Svg>
);

export const IconChevLeft = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M15 6l-6 6 6 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export const IconChevRight = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M9 6l6 6-6 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export const IconTrash = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"
      stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);

export const IconEdit = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 20h4L19 9l-4-4L4 16v4z" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
    <Path d="M14 6l4 4" stroke={color} strokeWidth="1.8"/>
  </Svg>
);

export const IconClose = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth="2" strokeLinecap="round"/>
  </Svg>
);

export const IconCheck = ({ color = 'currentColor', size = 18 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M5 12l4 4 10-10" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>
);
