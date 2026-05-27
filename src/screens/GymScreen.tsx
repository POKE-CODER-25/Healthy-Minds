import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { buildWorkoutRecommendations } from '@/constants/exercises';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import {
  getSelectedWorkoutPlan,
  getWorkoutProgress,
  saveSelectedWorkoutPlan,
  saveWorkoutProgress,
} from '@/services/workoutService';
import { WorkoutPlan, WorkoutPlanExercise, WorkoutProgress } from '@/types/fitness';

export default function GymScreen() {
  const { user, profile, loading } = useAuthSession();
  const [savedPlan, setSavedPlan] = useState<WorkoutPlan | null>(null);
  const [progress, setProgress] = useState<WorkoutProgress | null>(null);
  const [screenLoading, setScreenLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const dateKey = getDateKey();
  const selectedPath = profile?.selectedPath;
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;
  const recommendations = profile?.bodyReport && selectedPath
    ? buildWorkoutRecommendations({ selectedPath, bodyReport: profile.bodyReport })
    : [];
  const selectedExercises = savedPlan && savedPlan.selectedPath === selectedPath ? savedPlan.exercises : recommendations;
  const completedIds = progress?.completedExerciseIds ?? [];
  const muscleGroups = Array.from(new Set(selectedExercises.map((exercise) => exercise.muscleGroup)));

  useEffect(() => {
    let active = true;

    async function loadWorkoutData() {
      if (!user) {
        setScreenLoading(false);
        return;
      }

      setScreenLoading(true);
      const [nextPlan, nextProgress] = await Promise.all([
        getSelectedWorkoutPlan(user.uid),
        getWorkoutProgress(user.uid, dateKey),
      ]);

      if (active) {
        setSavedPlan(nextPlan);
        setProgress(nextProgress);
        setScreenLoading(false);
      }
    }

    loadWorkoutData();

    return () => {
      active = false;
    };
  }, [dateKey, user]);

  if (loading || screenLoading) {
    return (
      <AppShell scroll={false} style={styles.loading}>
        <ActivityIndicator color={Colors.light.primary} />
      </AppShell>
    );
  }

  if (!user) {
    return <Redirect href="/welcome" />;
  }

  if (!selectedPath) {
    return <Redirect href="/path-selection" />;
  }

  if (!profile?.bodyReport) {
    return <Redirect href="/body-report" />;
  }

  async function savePlan() {
    if (!user || !selectedPath) {
      return;
    }

    const plan: WorkoutPlan = {
      uid: user.uid,
      selectedPath,
      generatedAtIso: new Date().toISOString(),
      exercises: recommendations,
    };

    setSaving(true);

    try {
      const nextPlan = await saveSelectedWorkoutPlan(plan);
      setSavedPlan(nextPlan);
      const nextProgress = await saveWorkoutProgress({
        uid: user.uid,
        dateKey,
        selectedPath,
        selectedExerciseIds: nextPlan.exercises.map((exercise) => exercise.id),
        completedExerciseIds: completedIds.filter((id) => nextPlan.exercises.some((exercise) => exercise.id === id)),
        updatedAtIso: new Date().toISOString(),
      });
      setProgress(nextProgress);
    } finally {
      setSaving(false);
    }
  }

  async function toggleExercise(exerciseId: string) {
    if (!user || !selectedPath) {
      return;
    }

    const nextCompletedIds = completedIds.includes(exerciseId)
      ? completedIds.filter((id) => id !== exerciseId)
      : [...completedIds, exerciseId];
    const nextProgress: WorkoutProgress = {
      uid: user.uid,
      dateKey,
      selectedPath,
      selectedExerciseIds: selectedExercises.map((exercise) => exercise.id),
      completedExerciseIds: nextCompletedIds,
      updatedAtIso: new Date().toISOString(),
    };

    setProgress(nextProgress);
    await saveWorkoutProgress(nextProgress);
  }

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} gym</Text>
        <Text style={[styles.title, { color: theme.text }]}>{getPathTitle(selectedPath)}</Text>
        <Text style={styles.subtitle}>
          Ranked exercise recommendations based on path, gym access, experience, gender, and available training time.
        </Text>
        <View style={styles.heroPills}>
          <StatPill label="experience" value={profile.bodyReport.gymExperience ?? 'beginner'} accent={theme.accent} />
          <StatPill label="days/week" value={profile.bodyReport.trainingDaysPerWeek ?? '3'} accent={theme.accent} />
          <StatPill label="exercises" value={`${selectedExercises.length}`} accent={theme.accent} />
        </View>
      </View>

      <InfoCard
        title={profile.bodyReport.gymAccess === 'yes' ? 'Gym plan' : 'No-gym plan'}
        subtitle={getPathSubtitle(selectedPath)}
        accent={theme.accent}
      />

      <View style={styles.section}>
        <SectionHeader title="Muscle groups" hint="Plan coverage" />
        <View style={styles.groupWrap}>
          {muscleGroups.map((group) => (
            <View key={group} style={[styles.groupPill, { borderColor: theme.medium }]}>
              <Text style={[styles.groupText, { color: theme.accent }]}>{group}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.visualPlaceholder, { borderColor: theme.medium }]}>
        <Text style={[styles.visualTitle, { color: theme.accent }]}>3D Exercise Visual Placeholder</Text>
        <Text style={styles.visualText}>Future in-app movement models will render here. No external videos are used.</Text>
      </View>

      <PrimaryButton
        disabled={saving}
        label={saving ? 'Saving Plan...' : savedPlan?.selectedPath === selectedPath ? 'Refresh Saved Plan' : 'Save Recommended Plan'}
        onPress={savePlan}
        accent={theme.accent}
      />

      <View style={styles.section}>
        <SectionHeader title="Ranked exercise tutorials" hint="In-app text guides" />
        {selectedExercises.map((exercise) => (
          <ExerciseTutorialCard
            key={exercise.id}
            accent={theme.accent}
            completed={completedIds.includes(exercise.id)}
            exercise={exercise}
            onToggle={() => toggleExercise(exercise.id)}
          />
        ))}
      </View>
    </AppShell>
  );
}

function ExerciseTutorialCard({
  exercise,
  completed,
  accent,
  onToggle,
}: {
  exercise: WorkoutPlanExercise;
  completed: boolean;
  accent: string;
  onToggle: () => void;
}) {
  return (
    <View style={[styles.exerciseCard, Shadow.card]}>
      <View style={styles.exerciseHeader}>
        <View style={styles.rankBadge}>
          <Text style={[styles.rankText, { color: accent }]}>#{exercise.rank}</Text>
        </View>
        <View style={styles.exerciseTitleWrap}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={styles.exerciseMeta}>
            {exercise.muscleGroup} | {exercise.difficulty} | {exercise.equipment}
          </Text>
        </View>
      </View>
      <Text style={styles.reason}>{exercise.recommendationReason}</Text>
      <Text style={[styles.setsReps, { color: accent }]}>{exercise.setsReps}</Text>
      <TutorialList title="Instructions" items={exercise.instructions} />
      <TutorialList title="Common mistakes" items={exercise.commonMistakes} />
      <Pressable onPress={onToggle} style={[styles.completeButton, { borderColor: accent, backgroundColor: completed ? accent : '#ffffff' }]}>
        <Text style={[styles.completeText, { color: completed ? '#ffffff' : accent }]}>
          {completed ? 'Completed Today' : 'Mark Complete'}
        </Text>
      </Pressable>
    </View>
  );
}

function TutorialList({ title, items }: { title: string; items: string[] }) {
  return (
    <View style={styles.tutorialBlock}>
      <Text style={styles.tutorialTitle}>{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.tutorialRow}>
          <View style={styles.dot} />
          <Text style={styles.tutorialText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function getPathTitle(path: string) {
  if (path === 'cutting') {
    return 'Strength plus cardio support.';
  }

  if (path === 'bulking') {
    return 'Progressive overload plan.';
  }

  if (path === 'bodybuilding') {
    return 'Hypertrophy split builder.';
  }

  return 'Wellness movement plan.';
}

function getPathSubtitle(path: string) {
  if (path === 'cutting') {
    return 'Fat-loss friendly strength work, joint-friendly volume, and cardio support.';
  }

  if (path === 'bulking') {
    return 'Compound lifts and progression anchors for controlled muscle gain.';
  }

  if (path === 'bodybuilding') {
    return 'Muscle-group detail, hypertrophy ranges, and split-ready accessory work.';
  }

  return 'Beginner wellness movement with repeatable full-body basics.';
}

function getDateKey() {
  return new Date().toISOString().slice(0, 10);
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  backButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  backText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '900',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 33,
    lineHeight: 39,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  section: {
    gap: Spacing.three,
    marginTop: Spacing.four,
  },
  groupWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  groupPill: {
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  groupText: {
    fontSize: 12,
    fontWeight: '900',
  },
  visualPlaceholder: {
    minHeight: 126,
    borderRadius: Radius.xl,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: Spacing.three,
    marginVertical: Spacing.four,
    justifyContent: 'center',
    gap: Spacing.two,
  },
  visualTitle: {
    fontSize: 17,
    fontWeight: '900',
  },
  visualText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  exerciseCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  exerciseHeader: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'center',
  },
  rankBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#f7fbf8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 16,
    fontWeight: '900',
  },
  exerciseTitleWrap: {
    flex: 1,
    gap: Spacing.one,
  },
  exerciseName: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '900',
  },
  exerciseMeta: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  reason: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  setsReps: {
    fontSize: 15,
    fontWeight: '900',
  },
  tutorialBlock: {
    gap: Spacing.two,
  },
  tutorialTitle: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  tutorialRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: Colors.light.border,
    marginTop: 6,
  },
  tutorialText: {
    flex: 1,
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  completeButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  completeText: {
    fontSize: 12,
    fontWeight: '900',
  },
});
