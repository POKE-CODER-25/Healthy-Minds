import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { AnalyticsDay, buildTransformationAnalytics, TransformationAnalytics } from '@/services/analyticsService';

type ChartMetric = 'calories' | 'protein' | 'steps';

export default function AnalyticsScreen() {
  const { user, profile, fitnessPlan, loading } = useAuthSession();
  const [analytics, setAnalytics] = useState<TransformationAnalytics | null>(null);
  const [screenLoading, setScreenLoading] = useState(true);
  const selectedPath = profile?.selectedPath;
  const theme = selectedPath ? PATH_THEMES[selectedPath] : PATH_THEMES.health;

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      if (!user || !profile?.selectedPath || !profile.bodyReport || !fitnessPlan) {
        setScreenLoading(false);
        return;
      }

      setScreenLoading(true);
      const nextAnalytics = await buildTransformationAnalytics({
        uid: user.uid,
        fitnessPlan,
        timezone: profile.bodyReport.timezone,
      });

      if (active) {
        setAnalytics(nextAnalytics);
        setScreenLoading(false);
      }
    }

    loadAnalytics();

    return () => {
      active = false;
    };
  }, [fitnessPlan, profile?.bodyReport, profile?.selectedPath, user]);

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

  if (!analytics) {
    return (
      <AppShell>
        <InfoCard title="No analytics yet" subtitle="Log meals, steps, and Level Up evaluations to generate analytics." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <View style={[styles.hero, { borderColor: theme.medium, backgroundColor: theme.soft }]}>
        <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} analytics</Text>
        <Text style={[styles.title, { color: theme.text }]}>Transformation analytics</Text>
        <Text style={styles.subtitle}>Weekly calculations from stored meals, tracking, and Level Up evaluations. No impact prediction is shown.</Text>
        <View style={styles.heroPills}>
          <StatPill label="consistency" value={`${analytics.consistencyScore}%`} accent={theme.accent} />
          <StatPill label="data days" value={`${analytics.dataCoverageDays}/7`} accent={theme.accent} />
          <StatPill label="TDEE" value={`${fitnessPlan.estimatedTdee}`} accent={theme.accent} />
        </View>
      </View>

      <InfoCard
        title="General fitness estimate disclaimer"
        subtitle="These are general fitness estimates, not medical advice."
        accent={theme.accent}
      />

      <View style={styles.scoreGrid}>
        <ScoreCard accent={theme.accent} label="Current streak" value={`${analytics.currentStreak}`} />
        <ScoreCard accent={theme.accent} label="Cheat days left" value={`${analytics.cheatDaysRemaining}`} />
        <ScoreCard accent={theme.accent} label="Cheat days used" value={`${analytics.cheatDaysUsedThisWeek}`} />
        <ScoreCard accent={theme.accent} label="Calorie delta" value={`${analytics.weeklyCalorieDelta}`} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Weekly summary" hint="Calculated from logs" />
        {analytics.summaries.map((summary) => (
          <InfoCard key={summary} title={summary} accent={theme.accent} />
        ))}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Weekly calories" hint={`Avg ${analytics.averageCalories} / ${analytics.calorieTarget}`} />
        <BarChart accent="#f97316" days={analytics.days} metric="calories" target={analytics.calorieTarget} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Weekly protein" hint={`Avg ${analytics.averageProtein}g / ${analytics.proteinTarget}g`} />
        <BarChart accent="#2f80ed" days={analytics.days} metric="protein" target={analytics.proteinTarget} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Weekly steps" hint={`Avg ${analytics.averageSteps} / ${analytics.stepTarget}`} />
        <BarChart accent="#2f9e66" days={analytics.days} metric="steps" target={analytics.stepTarget} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Streak history" hint="Evaluated days only" />
        <View style={[styles.historyCard, Shadow.card]}>
          {analytics.days.map((day) => (
            <View key={day.dateKey} style={styles.historyRow}>
              <Text style={styles.historyLabel}>{day.label}</Text>
              <Text style={[styles.historyState, { color: day.streakSafe ? theme.accent : Colors.light.danger }]}>
                {day.streakSafe ? 'Safe' : 'Open'}
              </Text>
              <Text style={styles.historyMeta}>{day.cheatDayConsumed ? 'Cheat day used' : 'No cheat day'}</Text>
            </View>
          ))}
        </View>
      </View>
    </AppShell>
  );
}

function ScoreCard({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <View style={styles.scoreCard}>
      <Text style={[styles.scoreValue, { color: accent }]}>{value}</Text>
      <Text style={styles.scoreLabel}>{label}</Text>
    </View>
  );
}

function BarChart({ days, metric, target, accent }: { days: AnalyticsDay[]; metric: ChartMetric; target: number; accent: string }) {
  const maxValue = Math.max(target, ...days.map((day) => day[metric]), 1);

  return (
    <View style={[styles.chartCard, Shadow.card]}>
      <View style={styles.chartBody}>
        {days.map((day) => {
          const value = day[metric];
          const height = Math.max(8, Math.round((value / maxValue) * 132));
          const metTarget = value >= target;

          return (
            <View key={day.dateKey} style={styles.barColumn}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height, backgroundColor: metTarget ? accent : `${accent}77` }]} />
              </View>
              <Text style={styles.barValue}>{formatValue(value, metric)}</Text>
              <Text style={styles.barLabel}>{day.label}</Text>
            </View>
          );
        })}
      </View>
      <View style={styles.targetRow}>
        <View style={[styles.targetDot, { backgroundColor: accent }]} />
        <Text style={styles.targetText}>Target: {formatValue(target, metric)}</Text>
      </View>
    </View>
  );
}

function formatValue(value: number, metric: ChartMetric) {
  if (metric === 'protein') {
    return `${Math.round(value)}g`;
  }

  if (metric === 'steps') {
    return value >= 1000 ? `${Math.round(value / 100) / 10}k` : `${Math.round(value)}`;
  }

  return `${Math.round(value)}`;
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
  scoreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginBottom: Spacing.four,
  },
  scoreCard: {
    width: '48%',
    minHeight: 104,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    justifyContent: 'space-between',
  },
  scoreValue: {
    fontSize: 25,
    fontWeight: '900',
  },
  scoreLabel: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  section: {
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  chartCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    gap: Spacing.three,
  },
  chartBody: {
    minHeight: 176,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.two,
  },
  barTrack: {
    height: 138,
    width: '100%',
    maxWidth: 34,
    borderRadius: 999,
    backgroundColor: '#edf4f0',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 999,
  },
  barValue: {
    color: Colors.light.text,
    fontSize: 11,
    fontWeight: '900',
  },
  barLabel: {
    color: Colors.light.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  targetDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  targetText: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  historyCard: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.92)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    gap: Spacing.two,
  },
  historyRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  historyLabel: {
    width: 42,
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '900',
  },
  historyState: {
    width: 52,
    fontSize: 12,
    fontWeight: '900',
  },
  historyMeta: {
    flex: 1,
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '700',
  },
});
