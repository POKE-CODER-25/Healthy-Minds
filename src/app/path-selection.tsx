import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { saveSelectedPath } from '@/services/profileService';
import { FitnessPath } from '@/types/fitness';
import { getBodybuildingUnlockStatus } from '@/utils/bodybuildingUnlock';

const pathOptions: {
  key: FitnessPath;
  title: string;
  subtitle: string;
  emotion: string;
  icon: string;
  bullets: string[];
}[] = [
  {
    key: 'cutting',
    title: 'Cutting',
    subtitle: 'Fat loss, cardio rhythm, calorie deficit, and consistency.',
    emotion: 'Feel lighter, sharper, and in control of every choice.',
    icon: 'Ice',
    bullets: ['Steps', 'Calories burned', 'Water', 'Fasting timer'],
  },
  {
    key: 'bulking',
    title: 'Bulking',
    subtitle: 'Calorie surplus, strength, meals, and muscle-building habits.',
    emotion: 'Build size with warm structure and confident energy.',
    icon: 'Fuel',
    bullets: ['Meals', 'Calories consumed', 'Protein', 'Workouts'],
  },
  {
    key: 'bodybuilding',
    title: 'Bodybuilding',
    subtitle: 'Advanced physique training, split tracking, and premium progression.',
    emotion: 'Train like an athlete with long-term visual discipline.',
    icon: 'Gold',
    bullets: ['Gym split', 'Physique progress', 'Achievements', 'Advanced streaks'],
  },
  {
    key: 'health',
    title: 'Health',
    subtitle: 'General wellness tracking while you decide or stay balanced.',
    emotion: 'Stay calm, balanced, and consistent without pressure.',
    icon: 'Calm',
    bullets: ['Steps', 'Heart rate', 'Sleep', 'Water'],
  },
];

export default function PathSelectionScreen() {
  const { user, profile, refreshProfile } = useAuthSession();
  const [selectedPath, setSelectedPath] = useState<FitnessPath>('cutting');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const unlockStatus = getBodybuildingUnlockStatus(profile?.createdAt, profile?.streak);
  const currentPath = profile?.selectedPath;
  const isFirstPathSelection = !currentPath;
  const isHealthMode = currentPath === 'health' || currentPath === 'defaultFitness';
  const isCuttingOrBulking = currentPath === 'cutting' || currentPath === 'bulking';
  const isLockedTransformationPath = profile?.pathLocked && !isHealthMode;

  function getPathDisabled(path: FitnessPath) {
    if (isFirstPathSelection || isHealthMode) {
      return false;
    }

    if (isCuttingOrBulking && path === 'bodybuilding') {
      return !unlockStatus.unlocked;
    }

    return true;
  }

  async function save(path: FitnessPath) {
    if (!user || getPathDisabled(path)) {
      return;
    }

    if (isCuttingOrBulking && path === 'bodybuilding' && !unlockStatus.unlocked) {
      setError('Bodybuilding unlocks after 6 months of consistent usage. Keep building your streak.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      await saveSelectedPath(user.uid, path);
      await refreshProfile();
      router.replace('/body-report');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <ScreenHeader
        eyebrow="Choose your world"
        title="Your interface changes with your body path."
        subtitle="Transformation paths are permanent. Skip mode stays flexible and lets you decide later."
      />

      {isLockedTransformationPath && !isCuttingOrBulking ? (
        <InfoCard title="Path locked" subtitle="Your transformation path is permanent for this profile." />
      ) : null}

      {isCuttingOrBulking ? (
        <InfoCard
          title="Bodybuilding switch rule"
          subtitle={
            unlockStatus.unlocked
              ? 'Bodybuilding is unlocked for this account.'
              : `Bodybuilding unlocks after consistent usage. About ${unlockStatus.monthsRemaining} months remaining.`
          }
        />
      ) : null}

      <View style={styles.options}>
        {pathOptions.map((option) => {
          const theme = PATH_THEMES[option.key];
          const isLocked = getPathDisabled(option.key);

          return (
            <Pressable
              key={option.key}
              disabled={isLocked}
              onPress={() => setSelectedPath(option.key)}
              style={[
                styles.option,
                Shadow.soft,
                {
                  borderColor: selectedPath === option.key ? theme.accent : Colors.light.border,
                  backgroundColor: theme.surface,
                  opacity: isLocked ? 0.58 : 1,
                },
              ]}
            >
              <LinearGradient
                colors={[theme.soft, theme.surface, '#ffffff']}
                end={{ x: 1, y: 0 }}
                start={{ x: 0, y: 0 }}
                style={styles.optionGlow}
              >
                <View style={styles.optionTop}>
                  <View style={[styles.pathIcon, { backgroundColor: theme.soft }]}>
                    <Text style={[styles.pathIconText, { color: theme.accent }]}>{option.icon}</Text>
                  </View>
                  <View style={[styles.pathBadge, { backgroundColor: selectedPath === option.key ? theme.accent : theme.soft }]}>
                    <Text style={[styles.pathBadgeText, { color: selectedPath === option.key ? '#ffffff' : theme.accent }]}>
                      {selectedPath === option.key ? 'Selected' : option.key === 'health' ? 'Flexible' : isLocked ? 'Locked' : 'Path'}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
              <Text style={[styles.optionEmotion, { color: theme.accent }]}>{option.emotion}</Text>
              <View style={styles.bullets}>
                {option.bullets.map((bullet) => (
                  <Text key={bullet} style={styles.bullet}>
                    {bullet}
                  </Text>
                ))}
              </View>
              {isLocked && option.key === 'bodybuilding' && isCuttingOrBulking ? (
                <Text style={styles.lockText}>
                  Placeholder unlock: {unlockStatus.monthsRemaining} months remaining.
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <PrimaryButton
          disabled={saving || getPathDisabled(selectedPath)}
          label={saving ? 'Saving...' : 'Commit to Path'}
          accent={PATH_THEMES[selectedPath].accent}
          onPress={() => save(selectedPath)}
        />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  options: {
    gap: Spacing.three,
  },
  option: {
    borderWidth: 2,
    borderRadius: Radius.xl,
    padding: Spacing.four,
    gap: Spacing.two,
    overflow: 'hidden',
  },
  optionGlow: {
    marginHorizontal: -Spacing.four,
    marginTop: -Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
  },
  optionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  pathIcon: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pathIconText: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  pathBadge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  pathBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  optionTitle: {
    color: Colors.light.text,
    fontSize: 22,
    fontWeight: '900',
  },
  optionSubtitle: {
    color: Colors.light.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  optionEmotion: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '900',
  },
  bullets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  bullet: {
    backgroundColor: 'rgba(255,255,255,0.84)',
    borderColor: 'rgba(255,255,255,0.96)',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '800',
  },
  lockText: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  actions: {
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  error: {
    color: Colors.light.danger,
    fontSize: 13,
    lineHeight: 18,
    marginTop: Spacing.three,
  },
});
