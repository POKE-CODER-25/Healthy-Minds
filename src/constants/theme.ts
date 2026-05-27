import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#111c18',
    background: '#f7fbf9',
    surface: '#ffffff',
    surfaceSoft: '#eef9f3',
    backgroundElement: '#eef9f3',
    backgroundSelected: '#dcefe5',
    border: '#e2ece6',
    muted: '#64736d',
    textSecondary: '#64736d',
    primary: '#2f9e66',
    danger: '#c24141',
  },
  dark: {
    text: '#132019',
    background: '#f7fbf8',
    surface: '#ffffff',
    surfaceSoft: '#eef7f1',
    backgroundElement: '#eef7f1',
    backgroundSelected: '#dce9e0',
    border: '#dce9e0',
    muted: '#66736c',
    textSecondary: '#66736c',
    primary: '#2f9e66',
    danger: '#c24141',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const Shadow = {
  soft: {
    shadowColor: '#173827',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 4,
  },
  card: {
    shadowColor: '#173827',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.07,
    shadowRadius: 18,
    elevation: 3,
  },
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 620;
