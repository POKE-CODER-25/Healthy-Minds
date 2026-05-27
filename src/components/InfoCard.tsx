import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

type InfoCardProps = {
  title?: string;
  subtitle?: string;
  accent?: string;
  children?: ReactNode;
};

export function InfoCard({ title, subtitle, accent = Colors.light.primary, children }: InfoCardProps) {
  return (
    <View style={[styles.card, Shadow.soft]}>
      {title ? (
        <View style={styles.header}>
          <LinearGradient
            colors={[accent, `${accent}55`]}
            end={{ x: 1, y: 1 }}
            start={{ x: 0, y: 0 }}
            style={styles.accent}
          />
          <View style={styles.headerText}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.three,
    gap: Spacing.three,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  accent: {
    width: 42,
    height: 42,
    borderRadius: 16,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
});
