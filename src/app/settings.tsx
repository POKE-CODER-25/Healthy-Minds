import { signOut } from 'firebase/auth';
import { Href, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { GradientHero } from '@/components/PremiumUI';
import { InfoCard } from '@/components/InfoCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { auth } from '@/config/firebase';
import { Colors, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { getBodybuildingUnlockStatus } from '@/utils/bodybuildingUnlock';

export default function SettingsScreen() {
  const { profile } = useAuthSession();
  const unlockStatus = getBodybuildingUnlockStatus(profile?.createdAt, profile?.streak);
  const canChoosePath = profile?.selectedPath === 'health' || profile?.selectedPath === 'defaultFitness';

  async function logout() {
    await signOut(auth);
    router.replace('/welcome');
  }

  return (
    <AppShell>
      <GradientHero colors={['#ffffff', '#ecfdf4', '#fff7ed']} style={styles.hero}>
        <Text style={styles.heroLabel}>Healthy Minds</Text>
        <Text style={styles.heroTitle}>Calm controls for your account and path.</Text>
      </GradientHero>
      <ScreenHeader
        eyebrow="Settings"
        title="Control your account and path."
        subtitle="Transformation paths stay locked. Health mode can still choose a path later."
      />

      <InfoCard title="Bodybuilding unlock" subtitle="Placeholder logic for six months of consistent use.">
        <Text style={styles.settingText}>
          {unlockStatus.unlocked
            ? 'Bodybuilding is unlocked for this account.'
            : `${unlockStatus.daysSinceCreated}/${unlockStatus.requiredDays} usage days and ${
                profile?.streak ?? 0
              }/${unlockStatus.requiredStreak} streak days.`}
        </Text>
      </InfoCard>

      <InfoCard title="App identity" subtitle="Premium wellness plus fitness, built around disciplined progression.">
        <View style={styles.identityRow}>
          <Text style={styles.identityMark}>HM</Text>
          <Text style={styles.settingText}>Soft theme, focused cards, and path-based dashboards.</Text>
        </View>
      </InfoCard>

      <InfoCard title="Local reminders" subtitle="Meal, hydration, step, streak, workout, and sleep reminders.">
        <PrimaryButton label="Notification Settings" variant="soft" onPress={() => router.push('/notification-settings' as Href)} />
      </InfoCard>

      {canChoosePath ? (
        <PrimaryButton label="Choose My Path" onPress={() => router.push('/path-selection')} />
      ) : null}

      <PrimaryButton label="Logout" variant="outline" accent={Colors.light.danger} onPress={logout} style={styles.logout} />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 132,
    justifyContent: 'flex-end',
    marginBottom: Spacing.three,
  },
  heroLabel: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: Colors.light.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
    marginTop: Spacing.two,
  },
  settingText: {
    color: Colors.light.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  identityMark: {
    width: 54,
    height: 54,
    borderRadius: 20,
    backgroundColor: '#ecfdf4',
    color: Colors.light.primary,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 18,
    fontWeight: '900',
  },
  logout: {
    marginTop: Spacing.three,
  },
});
