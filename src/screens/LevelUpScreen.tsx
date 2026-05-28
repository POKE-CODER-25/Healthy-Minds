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
import { getLocalDateKey } from '@/utils/dateKeys';
import { createDefaultLevelUpState, previewDailyLevelUp } from '@/utils/levelUpEvaluation';

export default function LevelUpScreen() {
  const { user, profile, fitnessPlan, loading, refreshProfile } = useAuthSession();
  const [todayMealLog, setTodayMealLog] = useState<DailyMealLog | null>(null);
  const [todayTrackingRecord, setTodayTrackingRecord] = useState<DailyTrackingRecord | null>(null);
  const [yesterdayMealLog, setYesterdayMealLog] = useState<DailyMealLog | null>(null);
  const [yesterdayTrackingRecord, setYesterdayTrackingRecord] = useState<DailyTrackingRecord | null>(null);
  const [levelState, setLevelState] = useState<LevelUpState | null>(null);
  const [yesterdayEvaluation, setYesterdayEvaluation] = useState<LevelUpEvaluation | null>(null);
  const [screenLoading, setScreenLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const selectedPath = profile?.selectedPath;
  const timezone = profile?.bodyReport?.timezone;
  const todayKey = getLocalDateKey(0, timezone);
  const yesterdayKey = getLocalDateKey(-1, timezone);
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;

  useEffect(() => {
    let active = true;

    async function loadLevelUpData() {
      if (!user) {
        setScreenLoading(false);
        return;
      }

      setScreenLoading(true);
      const [
        nextTodayMealLog,
        nextTodayTrackingRecord,
        nextYesterdayMealLog,
        nextYesterdayTrackingRecord,
        nextState,
        nextYesterdayEvaluation,
      ] = await Promise.all([
        getDailyMealLog(user.uid, todayKey),
        getDailyTrackingRecord(user.uid, todayKey),
        getDailyMealLog(user.uid, yesterdayKey),
        getDailyTrackingRecord(user.uid, yesterdayKey),
        getLevelUpState(user.uid),
        getLevelUpEvaluation(user.uid, yesterdayKey),
      ]);

      if (active) {
        setTodayMealLog(nextTodayMealLog);
        setTodayTrackingRecord(nextTodayTrackingRecord);
        setYesterdayMealLog(nextYesterdayMealLog);
        setYesterdayTrackingRecord(nextYesterdayTrackingRecord);
        setLevelState(nextState);
        setYesterdayEvaluation(nextYesterdayEvaluation);
        setScreenLoading(false);
      }
    }

    loadLevelUpData();

    return () => {
      active = false;
    };
  }, [todayKey, user, yesterdayKey]);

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

  if (!profile?.bodyReport || !fitnessPlan) {
    return <Redirect href="/body-report" />;
  }

  const state = levelState ?? createDefaultLevelUpState(user.uid);
  const todayPreview = previewDailyLevelUp({
    uid: user.uid,
    dateKey: todayKey,
    selectedPath,
    fitnessPlan,
    mealLog: todayMealLog,
    trackingRecord: todayTrackingRecord,
    state,
  });
  const yesterdayPreview = previewDailyLevelUp({
    uid: user.uid,
    dateKey: yesterdayKey,
    selectedPath,
    fitnessPlan,
    mealLog: yesterdayMealLog,
    trackingRecord: yesterdayTrackingRecord,
    state,
  });
  const caloriesProgress = getProgress(todayPreview.caloriesTotal, todayPreview.calorieTarget);
  const proteinProgress = getProgress(todayPreview.proteinTotal, todayPreview.proteinTarget);
  const stepsProgress = getProgress(todayPreview.stepsTotal, todayPreview.stepTarget);
  const timezoneMissing = !profile.bodyReport.timezone;
  const currentStatusLabel = 'In progress';

  async function evaluateYesterday() {
    if (!user || !profile?.bodyReport || !selectedPath || !fitnessPlan) {
      return;
    }

    setEvaluating(true);

    try {
      const result = await evaluateAndSaveDailyLevelUp({
        uid: user.uid,
        dateKey: yesterdayKey,
        selectedPath,
        fitnessPlan,
        timezone,
      });
      setLevelState(result.nextState);
      if (result.evaluation) {
        setYesterdayEvaluation(result.evaluation);
      }
      const notificationSettings = await getNotificationSettings(user.uid);
      await refreshLocalNotificationSchedule({
        uid: user.uid,
        selectedPath,
        bodyReport: profile.bodyReport,
        fitnessPlan,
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
          Today is in progress. Streaks are evaluated only after the local day ends at 12:00 AM.
        </Text>
        <View style={styles.heroPills}>
          <StatPill label="streak" value={`${state.currentStreak}`} accent={theme.accent} />
          <StatPill label="cheat days" value={`${state.cheatDaysRemaining}`} accent={theme.accent} />
          <StatPill label="status" value={currentStatusLabel} accent={theme.accent} />
          <StatPill label="intensity" value={fitnessPlan.pathIntensity} accent={theme.accent} />
        </View>
      </View>
      <InfoCard
        title="General fitness estimate disclaimer"
        subtitle="These are general fitness estimates, not medical advice."
        accent={theme.accent}
      />

      <InfoCard
        title="Today is in progress"
        subtitle="No cheat day can be consumed before midnight. Use Evaluate yesterday after a day has ended."
        accent={theme.accent}
      />

      <View style={styles.section}>
        <SectionHeader title="Today requirements" hint={`${todayKey} | In progress`} />
        <View style={styles.metricGrid}>
          <ProgressTile
            accent={theme.accent}
            label="Calories"
            status="In progress"
            progress={caloriesProgress}
            value={`${round(todayPreview.caloriesTotal)} / ${todayPreview.calorieMin}-${todayPreview.calorieMax}`}
          />
          <ProgressTile
            accent={theme.accent}
            label="Protein"
            status="In progress"
            progress={proteinProgress}
            value={`${round(todayPreview.proteinTotal)}g / ${todayPreview.proteinTarget}g`}
          />
          <ProgressTile
            accent={theme.accent}
            label="Steps"
            status="In progress"
            progress={stepsProgress}
            value={`${todayPreview.stepsTotal} / ${todayPreview.stepTarget}`}
          />
          <ProgressTile
            accent={theme.accent}
            label={selectedPath === 'bodybuilding' ? 'Training' : 'Training target'}
            status="In progress"
            progress={todayPreview.trainingTarget ? getProgress(todayPreview.activeMinutesEstimate, todayPreview.trainingTarget) : 100}
            value={todayPreview.trainingTarget ? `${todayPreview.activeMinutesEstimate} / ${todayPreview.trainingTarget} min` : 'Not required'}
          />
        </View>
      </View>

      <View style={[styles.evaluationCard, Shadow.card]}>
        <Text style={styles.cardTitle}>Yesterday evaluation</Text>
        <Text style={styles.cardText}>
          Evaluate {yesterdayKey} after the day has ended. Passing all requirements adds 1 streak point. If yesterday
          failed, 1 cheat day is consumed only when cheat days are available; otherwise the streak resets.
        </Text>
        <View style={styles.metricGrid}>
          <ProgressTile
            accent={theme.accent}
            label="Calories"
            status={getRequirementStatus(yesterdayEvaluation?.calorieSatisfied ?? yesterdayPreview.calorieSatisfied)}
            progress={getProgress(yesterdayPreview.caloriesTotal, yesterdayPreview.calorieTarget)}
            value={`${round(yesterdayPreview.caloriesTotal)} / ${yesterdayPreview.calorieMin}-${yesterdayPreview.calorieMax}`}
          />
          <ProgressTile
            accent={theme.accent}
            label="Protein"
            status={getRequirementStatus(yesterdayEvaluation?.proteinSatisfied ?? yesterdayPreview.proteinSatisfied)}
            progress={getProgress(yesterdayPreview.proteinTotal, yesterdayPreview.proteinTarget)}
            value={`${round(yesterdayPreview.proteinTotal)}g / ${yesterdayPreview.proteinTarget}g`}
          />
          <ProgressTile
            accent={theme.accent}
            label="Steps"
            status={getRequirementStatus(yesterdayEvaluation?.stepsSatisfied ?? yesterdayPreview.stepsSatisfied)}
            progress={getProgress(yesterdayPreview.stepsTotal, yesterdayPreview.stepTarget)}
            value={`${yesterdayPreview.stepsTotal} / ${yesterdayPreview.stepTarget}`}
          />
          <ProgressTile
            accent={theme.accent}
            label={selectedPath === 'bodybuilding' ? 'Training' : 'Training target'}
            status={getRequirementStatus(yesterdayEvaluation?.trainingSatisfied ?? yesterdayPreview.trainingSatisfied)}
            progress={yesterdayPreview.trainingTarget ? getProgress(yesterdayPreview.activeMinutesEstimate, yesterdayPreview.trainingTarget) : 100}
            value={yesterdayPreview.trainingTarget ? `${yesterdayPreview.activeMinutesEstimate} / ${yesterdayPreview.trainingTarget} min` : 'Not required'}
          />
        </View>
        <InfoCard
          title={yesterdayEvaluation ? getStoredTitle(yesterdayEvaluation) : 'Yesterday not evaluated'}
          subtitle={yesterdayEvaluation ? getStoredStatusCopy(yesterdayEvaluation) : 'Manual testing: run Evaluate yesterday once to store the result.'}
          accent={theme.accent}
        />
        <PrimaryButton
          disabled={evaluating || Boolean(yesterdayEvaluation)}
          label={evaluating ? 'Evaluating...' : yesterdayEvaluation ? 'Yesterday Already Evaluated' : 'Evaluate Yesterday'}
          onPress={evaluateYesterday}
          accent={theme.accent}
        />
        {yesterdayEvaluation ? (
          <Text style={styles.lastEval}>Last evaluated: {new Date(yesterdayEvaluation.evaluatedAtIso).toLocaleString()}</Text>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Notifications" hint="Manual mode for now" />
        <InfoCard
          title="Meal reminders"
          subtitle={`Local reminders use the timezone saved in your body report. No location lookup runs in the app.${
            profile.bodyReport.timezone ? ` Saved timezone: ${profile.bodyReport.timezone}.` : ''
          }`}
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
  status,
  accent,
}: {
  label: string;
  value: string;
  progress: number;
  status: 'Met' | 'Open' | 'In progress';
  accent: string;
}) {
  const statusColor = status === 'Open' ? Colors.light.danger : accent;

  return (
    <View style={styles.progressTile}>
      <View style={styles.tileHeader}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Text style={[styles.passState, { color: statusColor }]}>{status}</Text>
      </View>
      <Text style={[styles.tileValue, { color: accent }]}>{value}</Text>
      <View style={styles.progressRail}>
        <View style={[styles.progressFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: accent }]} />
      </View>
    </View>
  );
}

function getRequirementStatus(passed: boolean): 'Met' | 'Open' {
  return passed ? 'Met' : 'Open';
}

function getStoredTitle(evaluation: LevelUpEvaluation) {
  if (evaluation.passed) {
    return 'Yesterday passed';
  }

  if (evaluation.cheatDayConsumed) {
    return 'Yesterday protected by cheat day';
  }

  return 'Yesterday failed and streak reset';
}

function getStoredStatusCopy(evaluation: LevelUpEvaluation) {
  if (evaluation.passed) {
    return 'Stored result: all requirements were met and 1 streak point was added.';
  }

  if (evaluation.cheatDayConsumed) {
    return 'Stored result: one or more requirements were missing and 1 cheat day protected the streak.';
  }

  return 'Stored result: one or more requirements were missing with no cheat days available, so the streak reset.';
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
