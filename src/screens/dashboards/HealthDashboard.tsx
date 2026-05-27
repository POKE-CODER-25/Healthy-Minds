import { StyleSheet, Text, View } from 'react-native';

import { DashboardLayout } from '@/components/DashboardLayout';
import { InfoCard } from '@/components/InfoCard';
import { BASE_TRACKING_METRICS } from '@/constants/fitness';
import { Colors, Radius, Spacing } from '@/constants/theme';

export function HealthDashboard() {
  return (
    <DashboardLayout
      path="health"
      eyebrow="Health mode"
      title="Wellness while you decide."
      subtitle="Health is a flexible wellness mode for general tracking or for users still choosing a transformation path."
      metrics={BASE_TRACKING_METRICS}
      showChoosePath
    >
      <InfoCard
        title="Activity cards"
        subtitle="General wellness signals stay visible without strict transformation pressure."
        accent="#2f9e66"
      >
        <View style={styles.activities}>
          {['Morning walk', 'Hydration rhythm', 'Sleep routine'].map((activity) => (
            <View key={activity} style={styles.activity}>
              <Text style={styles.activityTitle}>{activity}</Text>
              <Text style={styles.activityState}>Open</Text>
            </View>
          ))}
        </View>
      </InfoCard>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  activities: {
    gap: Spacing.two,
  },
  activity: {
    minHeight: 56,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',
    backgroundColor: '#f7fbf8',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityTitle: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  activityState: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '900',
  },
});
