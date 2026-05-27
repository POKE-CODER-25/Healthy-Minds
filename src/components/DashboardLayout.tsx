import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppShell } from '@/components/AppShell';
import { InfoCard } from '@/components/InfoCard';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { TrackingCard } from '@/components/TrackingCard';
import { BASE_TRACKING_METRICS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { FitnessPath, TrackingMetric } from '@/types/fitness';

type DashboardLayoutProps = {
  path: FitnessPath;
  eyebrow: string;
  title: string;
  subtitle: string;
  metrics?: TrackingMetric[];
  disciplineItems?: string[];
  children?: ReactNode;
  showChoosePath?: boolean;
};

export function DashboardLayout({
  path,
  eyebrow,
  title,
  subtitle,
  metrics = BASE_TRACKING_METRICS,
  disciplineItems,
  children,
  showChoosePath,
}: DashboardLayoutProps) {
  const theme = PATH_THEMES[path];
  const showDiscipline = Boolean(disciplineItems?.length);

  return (
    <AppShell>
      <LinearGradient
        colors={[theme.soft, '#ffffff']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={[styles.hero, { borderColor: theme.medium }]}
      >
        <View style={styles.topActions}>
          <Pressable onPress={() => router.push('/profile')} style={styles.linkButton}>
            <Text style={styles.linkText}>Profile</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/settings')} style={styles.linkButton}>
            <Text style={styles.linkText}>Settings</Text>
          </Pressable>
        </View>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>{eyebrow}</Text>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.heroPills}>
          <StatPill label="today focus" value="Clean" accent={theme.accent} />
          <StatPill label="micro win" value="Next" accent={theme.accent} />
        </View>
        {showDiscipline ? (
          <View style={styles.progressWrap}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressValue, { color: theme.accent }]}>64%</Text>
              <Text style={styles.progressLabel}>today rhythm</Text>
            </View>
            <View style={styles.progressRail}>
              <View style={[styles.progressFill, { backgroundColor: theme.accent, width: '64%' }]} />
            </View>
          </View>
        ) : null}
      </LinearGradient>

      <View style={styles.section}>
        <SectionHeader title="Today summary" hint="Live data placeholders" />
        <View style={[styles.summaryCard, { backgroundColor: theme.surface }]}>
          <Text style={[styles.summaryTitle, { color: theme.text }]}>Keep the rhythm simple.</Text>
          <Text style={styles.summaryText}>Hit the next small action, then let the streak take care of momentum.</Text>
        </View>
        <SectionHeader title="Tracking" hint="Daily signals" />
        <View style={styles.metricsGrid}>
          {metrics.map((metric) => (
            <TrackingCard key={metric.label} metric={metric} />
          ))}
        </View>
      </View>

      {disciplineItems ? (
        <InfoCard
          title="Daily Discipline"
          subtitle="Small wins compound into visible change."
          accent={theme.accent}
        >
          <View style={styles.checklist}>
            {disciplineItems.map((item) => (
              <View key={item} style={styles.checkItem}>
                <View style={[styles.checkMark, { borderColor: theme.accent }]} />
                <Text style={styles.checkText}>{item}</Text>
              </View>
            ))}
          </View>
          <View style={styles.scorePanel}>
            <LinearGradient
              colors={[theme.soft, '#ffffff']}
              end={{ x: 1, y: 0 }}
              start={{ x: 0, y: 0 }}
              style={styles.scoreGradient}
            >
              <View>
                <Text style={[styles.score, { color: theme.accent }]}>82</Text>
                <Text style={styles.scoreLabel}>discipline score</Text>
              </View>
              <View>
                <Text style={[styles.score, { color: theme.accent }]}>14</Text>
                <Text style={styles.scoreLabel}>day streak</Text>
              </View>
            </LinearGradient>
          </View>
        </InfoCard>
      ) : null}

      {children}

      {showChoosePath ? (
        <PrimaryButton
          label="Choose My Path"
          accent={theme.accent}
          onPress={() => router.push('/path-selection')}
        />
      ) : null}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    gap: Spacing.three,
    marginBottom: Spacing.four,
    overflow: 'hidden',
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  linkButton: {
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderColor: 'rgba(255,255,255,0.9)',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  linkText: {
    color: Colors.light.text,
    fontSize: 12,
    fontWeight: '800',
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
  progressWrap: {
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.two,
  },
  progressValue: {
    fontSize: 24,
    fontWeight: '900',
  },
  progressLabel: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  progressRail: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.88)',
    marginTop: Spacing.three,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  section: {
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  summaryCard: {
    borderRadius: Radius.xl,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  summaryText: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
    marginTop: Spacing.one,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  checklist: {
    gap: Spacing.two,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 36,
  },
  checkMark: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 2,
    backgroundColor: '#ffffff',
  },
  checkText: {
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '700',
  },
  scorePanel: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  scoreGradient: {
    padding: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  score: {
    fontSize: 28,
    fontWeight: '900',
  },
  scoreLabel: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '800',
  },
});
