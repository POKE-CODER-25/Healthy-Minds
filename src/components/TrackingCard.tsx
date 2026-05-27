import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { TrackingMetric } from '@/types/fitness';

export function TrackingCard({ metric }: { metric: TrackingMetric }) {
  // Future integration points: Google Fit, Apple Health, device sensors,
  // and real movement tracking can hydrate these placeholder metrics.
  return (
    <View style={[styles.card, Shadow.soft]}>
      <LinearGradient
        colors={[`${metric.accent}26`, '#ffffff']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.iconSurface}
      >
        <View style={[styles.dot, { backgroundColor: metric.accent }]} />
      </LinearGradient>
      <Text numberOfLines={2} style={styles.label}>{metric.label}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{metric.value}</Text>
        {metric.unit ? <Text style={styles.unit}>{metric.unit}</Text> : null}
      </View>
      <Text style={styles.helper}>{metric.helper}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    minHeight: 164,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: Radius.xl,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',
    overflow: 'hidden',
  },
  iconSurface: {
    width: 44,
    height: 44,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 6,
  },
  label: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  value: {
    color: Colors.light.text,
    fontSize: 25,
    fontWeight: '900',
  },
  unit: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  helper: {
    color: Colors.light.muted,
    fontSize: 11,
    lineHeight: 15,
    marginTop: Spacing.two,
  },
});
