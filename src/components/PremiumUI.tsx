import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

type PremiumCardProps = {
  children: ReactNode;
  accent?: string;
  style?: StyleProp<ViewStyle>;
};

export function PremiumCard({ children, accent = Colors.light.primary, style }: PremiumCardProps) {
  return (
    <View style={[styles.card, Shadow.card, style]}>
      <LinearGradient
        colors={[`${accent}16`, 'rgba(255,255,255,0)']}
        end={{ x: 1, y: 0 }}
        pointerEvents="none"
        start={{ x: 0, y: 0 }}
        style={styles.cardWash}
      />
      {children}
    </View>
  );
}

type GradientHeroProps = {
  children: ReactNode;
  colors: [string, string, ...string[]];
  style?: StyleProp<ViewStyle>;
};

export function GradientHero({ children, colors, style }: GradientHeroProps) {
  return (
    <LinearGradient colors={colors} end={{ x: 1, y: 1 }} start={{ x: 0, y: 0 }} style={[styles.hero, Shadow.soft, style]}>
      <View pointerEvents="none" style={styles.heroBlobLarge} />
      <View pointerEvents="none" style={styles.heroBlobSmall} />
      {children}
    </LinearGradient>
  );
}

type StatPillProps = {
  label: string;
  value: string;
  accent?: string;
};

export function StatPill({ label, value, accent = Colors.light.primary }: StatPillProps) {
  return (
    <View style={styles.statPill}>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

type SectionHeaderProps = {
  title: string;
  hint?: string;
};

export function SectionHeader({ title, hint }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: Radius.xl,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.96)',
    overflow: 'hidden',
  },
  cardWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
  },
  hero: {
    borderRadius: Radius.xl,
    padding: Spacing.four,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
  },
  heroBlobLarge: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 999,
    right: -76,
    top: -64,
    backgroundColor: 'rgba(255,255,255,0.42)',
  },
  heroBlobSmall: {
    position: 'absolute',
    width: 118,
    height: 118,
    borderRadius: 999,
    left: -36,
    bottom: -28,
    backgroundColor: 'rgba(255,255,255,0.34)',
  },
  statPill: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '900',
  },
  statLabel: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  sectionTitle: {
    color: Colors.light.text,
    fontSize: 21,
    fontWeight: '900',
  },
  sectionHint: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
  },
});
