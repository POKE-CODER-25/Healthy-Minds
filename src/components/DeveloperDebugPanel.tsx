import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { getLevelUpEvaluation, getLevelUpState } from '@/services/levelUpService';
import { getStepProviderDebugStatus } from '@/services/stepProviders';
import { LevelUpEvaluation, LevelUpState } from '@/types/fitness';
import { getLocalDateKey } from '@/utils/dateKeys';

export function DeveloperDebugPanel() {
  const pathname = usePathname();
  const { user, profile, fitnessPlan } = useAuthSession();
  const [levelState, setLevelState] = useState<LevelUpState | null>(null);
  const [evaluation, setEvaluation] = useState<LevelUpEvaluation | null>(null);
  const timezone = profile?.bodyReport?.timezone;
  const dateKey = getLocalDateKey(-1, timezone);
  const selectedPath = profile?.selectedPath;

  useEffect(() => {
    let active = true;

    async function loadDebugState() {
      if (!user) {
        setLevelState(null);
        setEvaluation(null);
        return;
      }

      const [nextState, nextEvaluation] = await Promise.all([
        getLevelUpState(user.uid),
        getLevelUpEvaluation(user.uid, dateKey),
      ]);

      if (active) {
        setLevelState(nextState);
        setEvaluation(nextEvaluation);
      }
    }

    loadDebugState();

    return () => {
      active = false;
    };
  }, [dateKey, user]);

  if (!user) {
    return null;
  }

  const report = profile?.bodyReport;
  const reportValues = report
    ? [
        `height=${report.height || 'missing'}`,
        `weight=${report.weight || 'missing'}`,
        `age=${report.age || 'missing'}`,
        `gender=${report.gender || 'missing'}`,
        `activity=${report.activityLevel}`,
        `time=${report.timeAvailablePerDay || 'missing'}`,
        `timezone=${report.timezone || 'manual-required'}`,
      ]
    : ['bodyReport=missing'];

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>Developer debug</Text>
      <DebugRow label="Current user path" value={selectedPath ?? 'missing'} />
      <DebugRow label="Current route" value={pathname} />
      <DebugRow label="Daily calorie target" value={fitnessPlan ? String(fitnessPlan.dailyCalorieTarget) : 'missing'} />
      <DebugRow label="Protein target" value={fitnessPlan ? `${fitnessPlan.proteinTarget}g` : 'missing'} />
      <DebugRow label="Step goal" value={fitnessPlan ? String(fitnessPlan.stepGoal) : 'missing'} />
      <DebugRow label="Step sync providers" value={getStepProviderDebugStatus()} />
      <DebugRow label="Streak status" value={getStreakStatus(levelState, evaluation)} />
      <DebugRow label="Cheat days" value={levelState ? String(levelState.cheatDaysRemaining) : 'missing'} />
      <DebugRow label="Plan values used" value={fitnessPlan ? `BMR=${fitnessPlan.bmr}, TDEE=${fitnessPlan.estimatedTdee}, intensity=${fitnessPlan.pathIntensity}` : 'missing'} />
      <DebugRow label="Report values used" value={reportValues.join(', ')} />
    </View>
  );
}

function DebugRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

function getStreakStatus(levelState: LevelUpState | null, evaluation: LevelUpEvaluation | null) {
  if (!levelState) {
    return 'missing';
  }

  if (!evaluation) {
    return `manual mode, not evaluated today, streak=${levelState.currentStreak}`;
  }

  return `${evaluation.passed ? 'passed' : evaluation.streakSafe ? 'protected' : 'failed'}, streak ${evaluation.previousStreak}->${evaluation.resultingStreak}`;
}

const styles = StyleSheet.create({
  panel: {
    gap: Spacing.two,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#111827',
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  title: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  row: {
    gap: Spacing.one,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    paddingTop: Spacing.two,
  },
  label: {
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  value: {
    color: '#f9fafb',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },
});
