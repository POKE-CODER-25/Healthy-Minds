import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

type LogoMarkProps = {
  size?: 'sm' | 'md' | 'lg';
  accent?: string;
};

export function LogoMark({ size = 'md', accent = Colors.light.primary }: LogoMarkProps) {
  const dimension = size === 'lg' ? 96 : size === 'sm' ? 42 : 64;
  const fontSize = size === 'lg' ? 31 : size === 'sm' ? 14 : 21;

  return (
    <View style={[styles.wrap, Shadow.card, { width: dimension, height: dimension, borderRadius: size === 'sm' ? 16 : Radius.lg }]}>
      <LinearGradient
        colors={[accent, softenAccent(accent)]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.gradient}
      >
        <View style={styles.inner}>
          <Text style={[styles.text, { fontSize }]}>HM</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

function softenAccent(accent: string) {
  const overrides: Record<string, string> = {
    '#2f9e66': '#7dd3a8',
    '#2f80ed': '#8ec5ff',
    '#f97316': '#ffc178',
    '#b88900': '#e0c05a',
  };

  return overrides[accent] ?? '#7dd3a8';
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: Colors.light.surface,
  },
  gradient: {
    flex: 1,
    padding: Spacing.one,
  },
  inner: {
    flex: 1,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.88)',
  },
  text: {
    color: Colors.light.text,
    fontWeight: '900',
    letterSpacing: 0,
  },
});
