import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { GradientHero } from '@/components/PremiumUI';
import { InfoCard } from '@/components/InfoCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PATH_LABELS } from '@/constants/fitness';
import { Colors, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';

export default function ProfileScreen() {
  const { user, profile, fitnessPlan } = useAuthSession();
  const report = profile?.bodyReport;

  return (
    <AppShell>
      <GradientHero colors={['#ecfdf4', '#ffffff', '#eaf5ff']} style={styles.hero}>
        <Text style={styles.heroLabel}>Healthy Minds account</Text>
        <Text style={styles.heroEmail}>{user?.email ?? 'Signed in profile'}</Text>
      </GradientHero>
      <ScreenHeader
        eyebrow="Profile"
        title="Your transformation profile."
        subtitle={user?.email ?? 'Healthy Minds account'}
      />

      <InfoCard
        title="Current mode"
        subtitle={profile?.selectedPath ? PATH_LABELS[profile.selectedPath] : 'No path selected'}
      >
        <Text style={styles.muted}>
          {profile?.pathLocked
            ? 'This transformation path is locked for long-term consistency.'
            : 'You can choose a transformation path from your dashboard or settings.'}
        </Text>
      </InfoCard>

      <InfoCard
        title="Location and timezone"
        subtitle={report?.timezone ? `Timezone: ${report.timezone}` : 'Timezone missing'}
      >
        <Text style={styles.muted}>
          {formatLocation(report?.locationCity, report?.locationRegion, report?.locationCountry) || 'No city or region saved. Location is optional; manual timezone keeps the app working.'}
        </Text>
      </InfoCard>

      {fitnessPlan ? (
        <InfoCard title="Current fitness plan" subtitle="Calculated from your body report and selected path.">
          <View style={styles.grid}>
            {[
              ['BMR', fitnessPlan.bmr],
              ['Estimated TDEE', fitnessPlan.estimatedTdee],
              ['Daily calories', fitnessPlan.dailyCalorieTarget],
              ['Protein', `${fitnessPlan.proteinTarget}g`],
              ['Carbs', `${fitnessPlan.carbsTarget}g`],
              ['Fiber', `${fitnessPlan.fiberTarget}g`],
              ['Step goal', fitnessPlan.stepGoal],
              ['Path intensity', fitnessPlan.pathIntensity],
            ].map(([key, value]) => (
              <View key={key} style={styles.row}>
                <Text style={styles.key}>{key}</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ))}
          </View>
        </InfoCard>
      ) : null}

      <InfoCard title="General fitness estimate disclaimer" subtitle="These are general fitness estimates, not medical advice." />

      {report ? (
        <InfoCard title="Body report" subtitle="Baseline fields saved in Firestore.">
          <View style={styles.grid}>
            {Object.entries(report).map(([key, value]) => (
              <View key={key} style={styles.row}>
                <Text style={styles.key}>{key}</Text>
                <Text style={styles.value}>{value}</Text>
              </View>
            ))}
          </View>
        </InfoCard>
      ) : (
        <InfoCard title="Body report empty" subtitle="Complete your report to activate dashboard recommendations." />
      )}

      <PrimaryButton label="Back to Dashboard" onPress={() => router.back()} />
    </AppShell>
  );
}

function formatLocation(city?: string, region?: string, country?: string) {
  return [city, region, country].filter(Boolean).join(', ');
}

const styles = StyleSheet.create({
  muted: {
    color: Colors.light.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  hero: {
    minHeight: 142,
    justifyContent: 'flex-end',
    marginBottom: Spacing.three,
  },
  heroLabel: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  heroEmail: {
    color: Colors.light.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    marginTop: Spacing.two,
  },
  grid: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    backgroundColor: 'rgba(247,251,248,0.92)',
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  key: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  value: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'right',
    flex: 1,
  },
});
