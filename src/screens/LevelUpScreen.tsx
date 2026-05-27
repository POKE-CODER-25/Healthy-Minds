import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { getDailyMealLog } from '@/services/dietLogService';
import { evaluateAndSaveDailyLevelUp, getLevelUpEvaluation, getLevelUpState } from '@/services/levelUpService';
import { getNotificationSettings, refreshLocalNotificationSchedule } from '@/services/notificationService';
import { getDailyTrackingRecord } from '@/services/trackingService';
import {
  DailyMealLog,
  DailyTrackingRecord,
  LevelUpEvaluation,
  LevelUpState,
} from '@/types/fitness';
import { createDefaultLevelUpState, evaluateDailyLevelUp } from '@/utils/levelUpEvaluation';

export default function LevelUpScreen() {
  const { user, profile, loading, refreshProfile } = useAuthSession();
  const [mealLog, setMealLog] = useState<DailyMealLog | null>(null);
  const [trackingRecord, setTrackingRecord] = useState<DailyTrackingRecord | null>(null);
  const [levelState, setLevelState] = useState<LevelUpState | null>(null);
  const [evaluation, setEvaluation] = useState<LevelUpEvaluation | null>(null);
  const [screenLoading, setScreenLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const dateKey = getDateKey();
  const selectedPath = profile?.selectedPath;
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;

  useEffect(() => {
    let active = true;

    async function loadLevelUpData() {
      if (!user) {
        setScreenLoading(false);
        return;
      }

      setScreenLoading(true);
      const [nextMealLog, nextTrackingRecord, nextState, nextEvaluation] = await Promise.all([
        getDailyMealLog(user.uid, dateKey),
        getDailyTrackingRecord(user.uid, dateKey),
        getLevelUpState(user.uid),
        getLevelUpEvaluation(user.uid, dateKey),
      ]);

      if (active) {
        setMealLog(nextMealLog);
        setTrackingRecord(nextTrackingRecord);
        setLevelState(nextState);
        setEvaluation(nextEvaluation);
        setScreenLoading(false);
      }
    }

    loadLevelUpData();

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

  const state = levelState ?? createDefaultLevelUpState(user.uid);
  const preview = evaluateDailyLevelUp({
    uid: user.uid,
    dateKey,
    selectedPath,
    bodyReport: profile.bodyReport,
    mealLog,
    trackingRecord,
    state,
    existingEvaluation: evaluation,
  }).evaluation;
  const caloriesProgress = getProgress(preview.caloriesTotal, preview.calorieTarget);
  const proteinProgress = getProgress(preview.proteinTotal, preview.proteinTarget);
  const stepsProgress = getProgress(preview.stepsTotal, preview.stepTarget);
  const timezoneMissing = !profile.bodyReport.timezone;

  async function evaluateToday() {
    if (!user || !profile?.bodyReport || !selectedPath) {
      return;
    }

    setEvaluating(true);

    try {
      const result = await evaluateAndSaveDailyLevelUp({
        uid: user.uid,
        dateKey,
        selectedPath,
        bodyReport: profile.bodyReport,
      });
      setLevelState(result.nextState);
      setEvaluation(result.evaluation);
      const notificationSettings = await getNotificationSettings(user.uid);
      await refreshLocalNotificationSchedule({
        uid: user.uid,
        selectedPath,
        bodyReport: profile.bodyReport,
        settings: notificationSettings,
      });
      await refreshProfile();
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} level up</Text>
        <Text style={[styles.title, { color: theme.text }]}>Streak control</Text>
        <Text style={styles.subtitle}>
          Today&apos;s streak is evaluated only from stored Diet logs and Tracking logs.
        </Text>
        <View style={styles.heroPills}>
          <StatPill label="streak" value={`${state.currentStreak}`} accent={theme.accent} />
          <StatPill label="cheat days" value={`${state.cheatDaysRemaining}`} accent={theme.accent} />
          <StatPill label="status" value={preview.streakSafe ? 'Safe' : 'At risk'} accent={theme.accent} />
        </View>
      </View>

      <InfoCard
        title={preview.streakSafe ? 'Today is protected' : 'Today is at risk'}
        subtitle={getStatusCopy(preview)}
        accent={theme.accent}
      />

      <View style={styles.section}>
        <SectionHeader title="Today requirements" hint={dateKey} />
        <View style={styles.metricGrid}>
          <ProgressTile
            accent={theme.accent}
            label="Calories"
            passed={preview.calorieSatisfied}
            progress={caloriesProgress}
            value={`${round(preview.caloriesTotal)} / ${preview.calorieMin}-${preview.calorieMax}`}
          />
          <ProgressTile
            accent={theme.accent}
            label="Protein"
            passed={preview.proteinSatisfied}
            progress={proteinProgress}
            value={`${round(preview.proteinTotal)}g / ${preview.proteinTarget}g`}
          />
          <ProgressTile
            accent={theme.accent}
            label="Steps"
            passed={preview.stepsSatisfied}
            progress={stepsProgress}
            value={`${preview.stepsTotal} / ${preview.stepTarget}`}
          />
          <ProgressTile
            accent={theme.accent}
            label={selectedPath === 'bodybuilding' ? 'Training' : 'Training target'}
            passed={preview.trainingSatisfied}
            progress={preview.trainingTarget ? getProgress(preview.activeMinutesEstimate, preview.trainingTarget) : 100}
            value={preview.trainingTarget ? `${preview.activeMinutesEstimate} / ${preview.trainingTarget} min` : 'Not required'}
          />
        </View>
      </View>

      <View style={[styles.evaluationCard, Shadow.card]}>
        <Text style={styles.cardTitle}>Daily evaluation</Text>
        <Text style={styles.cardText}>
          Passing all required conditions adds 1 streak point. Failing consumes 1 cheat day if available. With 0 cheat
          days, a failed day resets the streak.
        </Text>
        <PrimaryButton
          disabled={evaluating}
          label={evaluating ? 'Evaluating...' : 'Evaluate Today'}
          onPress={evaluateToday}
          accent={theme.accent}
        />
        {evaluation ? (
          <Text style={styles.lastEval}>Last evaluated: {new Date(evaluation.evaluatedAtIso).toLocaleString()}</Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Notification placeholders" hint="Coming soon" />
        <InfoCard
          title="Meal reminders"
          subtitle={`Placeholder schedule: breakfast 8:00, lunch 13:00, snack 17:00, dinner 20:00${
            profile.bodyReport.timezone ? ` (${profile.bodyReport.timezone})` : ''
          }.`}
          accent={theme.accent}
        />
        {timezoneMissing ? (
          <InfoCard
            title="Timezone needed"
            subtitle="Add your timezone in the body report so future local meal reminders can be scheduled correctly."
            accent={Colors.light.danger}
          />
        ) : null}
      </View>
    </AppShell>
  );
}

function ProgressTile({
  label,
  value,
  progress,
  passed,
  accent,
}: {
  label: string;
  value: string;
  progress: number;
  passed: boolean;
  accent: string;
}) {
  return (
    <View style={styles.progressTile}>
      <View style={styles.tileHeader}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Text style={[styles.passState, { color: passed ? accent : Colors.light.danger }]}>
          {passed ? 'Met' : 'Open'}
        </Text>
      </View>
      <Text style={[styles.tileValue, { color: accent }]}>{value}</Text>
      <View style={styles.progressRail}>
        <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: accent }]} />
      </View>
    </View>
  );
}

function getStatusCopy(evaluation: LevelUpEvaluation) {
  if (evaluation.passed) {
    return 'All requirements are met. Evaluating today will add 1 streak point.';
  }

  if (evaluation.cheatDayConsumed) {
    return 'One or more requirements are missing, but a cheat day will protect the streak when evaluated.';
  }

  return 'One or more requirements are missing and no cheat days are available. Evaluating now will reset the streak.';
}

function getProgress(total: number, target: number) {
  if (target <= 0) {
    return 100;
  }

  return Math.round((total / target) * 100);
}

function round(value: number) {
  return Math.round(value);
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
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  progressTile: {
    width: '48%',
    minHeight: 142,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  tileLabel: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '900',
  },
  passState: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  tileValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  progressRail: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e8f0eb',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  evaluationCard: {
    gap: Spacing.three,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  cardTitle: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '900',
  },
  cardText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  lastEval: {
    color: Colors.light.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
});
