import { LinearGradient } from 'expo-linear-gradient';
import { Href, Redirect, router } from 'expo-router';
import { ReactElement } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AnimatedEntrance } from '@/components/AnimatedEntrance';
import { AppShell } from '@/components/AppShell';
import { DeveloperDebugPanel } from '@/components/DeveloperDebugPanel';
import { InfoCard } from '@/components/InfoCard';
import { LogoMark } from '@/components/LogoMark';
import { SectionHeader, StatPill } from '@/components/PremiumUI';
import { MODULE_CARDS, MODULE_CONTENT } from '@/constants/modules';
import { PATH_LABELS, PATH_THEMES } from '@/constants/fitness';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';
import { FitnessPath, FitnessPlan, ModuleKey } from '@/types/fitness';

type GuardedProfileProps = {
  children: (path: FitnessPath, fitnessPlan: FitnessPlan) => ReactElement;
};

function GuardedProfile({ children }: GuardedProfileProps) {
  const { user, profile, fitnessPlan, loading } = useAuthSession();

  if (loading) {
    return (
      <AppShell scroll={false} style={styles.loading}>
        <ActivityIndicator color={Colors.light.primary} />
      </AppShell>
    );
  }

  if (!user) {
    return <Redirect href="/welcome" />;
  }

  if (!profile?.selectedPath) {
    return <Redirect href="/path-selection" />;
  }

  if (!profile.bodyReport || !fitnessPlan) {
    return <Redirect href="/body-report" />;
  }

  return children(profile.selectedPath, fitnessPlan);
}

export function ModuleHomeScreen() {
  return (
    <GuardedProfile>
      {(selectedPath, fitnessPlan) => {
        const theme = PATH_THEMES[selectedPath];

        return (
          <AppShell>
            <AnimatedEntrance>
              <LinearGradient
                colors={[theme.soft, '#ffffff']}
                end={{ x: 1, y: 1 }}
                start={{ x: 0, y: 0 }}
                style={[styles.hero, Shadow.soft, { borderColor: theme.medium }]}
              >
                <View style={styles.topActions}>
                  <LogoMark size="sm" accent={theme.accent} />
                  <View style={styles.navActions}>
                    <Pressable onPress={() => router.push('/profile')} style={styles.linkButton}>
                      <Text style={styles.linkText}>Profile</Text>
                    </Pressable>
                    <Pressable onPress={() => router.push('/settings')} style={styles.linkButton}>
                      <Text style={styles.linkText}>Settings</Text>
                    </Pressable>
                  </View>
                </View>
                <Text style={[styles.eyebrow, { color: theme.accent }]}>{PATH_LABELS[selectedPath]} dashboard</Text>
                <Text style={[styles.title, { color: theme.text }]}>Choose today&apos;s fitness module.</Text>
                <Text style={styles.subtitle}>
                  Diet, training, tracking, and level progression now adapt to your selected path.
                </Text>
                <View style={styles.heroPills}>
                  <StatPill label="path" value={PATH_LABELS[selectedPath]} accent={theme.accent} />
                  <StatPill label="calories" value={`${fitnessPlan.dailyCalorieTarget}`} accent={theme.accent} />
                  <StatPill label="steps" value={`${fitnessPlan.stepGoal}`} accent={theme.accent} />
                </View>
                <View style={styles.heroProgress}>
                  <View style={[styles.heroProgressFill, { backgroundColor: theme.accent }]} />
                </View>
              </LinearGradient>
            </AnimatedEntrance>

            <AnimatedEntrance delay={80}>
            <View style={styles.section}>
              <SectionHeader title="Modules" hint="Path based" />
              <View style={styles.moduleGrid}>
                <Pressable
                  onPress={() => router.push('/analytics' as Href)}
                  style={({ pressed }) => [
                    styles.moduleCard,
                    Shadow.card,
                    { borderColor: theme.medium, transform: [{ scale: pressed ? 0.99 : 1 }] },
                  ]}
                >
                  <View style={[styles.moduleIcon, { backgroundColor: theme.soft }]}>
                    <Text style={[styles.moduleIconText, { color: theme.accent }]}>A</Text>
                  </View>
                  <View style={styles.moduleCopy}>
                    <Text style={[styles.moduleTitle, { color: theme.text }]}>Analytics</Text>
                    <Text style={styles.moduleText}>Review transformation progress</Text>
                  </View>
                  <Text style={[styles.moduleArrow, { color: theme.accent }]}>Open</Text>
                </Pressable>
                {MODULE_CARDS.map((card) => (
                  <Pressable
                    key={card.key}
                    onPress={() => router.push(card.route as Href)}
                    style={({ pressed }) => [
                      styles.moduleCard,
                      Shadow.card,
                      { borderColor: theme.medium, transform: [{ scale: pressed ? 0.99 : 1 }] },
                    ]}
                  >
                    <View style={[styles.moduleIcon, { backgroundColor: theme.soft }]}>
                      <Text style={[styles.moduleIconText, { color: theme.accent }]}>{card.icon}</Text>
                    </View>
                    <View style={styles.moduleCopy}>
                      <Text style={[styles.moduleTitle, { color: theme.text }]}>{card.title}</Text>
                      <Text style={styles.moduleText}>{card.action}</Text>
                    </View>
                    <Text style={[styles.moduleArrow, { color: theme.accent }]}>Open</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            </AnimatedEntrance>

            <AnimatedEntrance delay={140}>
            {selectedPath === 'health' || selectedPath === 'defaultFitness' ? (
              <InfoCard
                title="Flexible mode"
                subtitle="Health users can keep using these modules or choose a locked transformation path later."
                accent={theme.accent}
              />
            ) : (
              <InfoCard
                title="Path locked"
                subtitle="Your modules stay tuned to this transformation path for long-term consistency."
                accent={theme.accent}
              />
            )}
            </AnimatedEntrance>

            <DeveloperDebugPanel />
          </AppShell>
        );
      }}
    </GuardedProfile>
  );
}

export function FitnessModuleScreen({ moduleKey }: { moduleKey: ModuleKey }) {
  return (
    <GuardedProfile>
      {(selectedPath, fitnessPlan) => {
        const content = MODULE_CONTENT[moduleKey][selectedPath];
        const theme = PATH_THEMES[selectedPath];
        const activeCard = MODULE_CARDS.find((card) => card.key === moduleKey);

        return (
          <AppShell>
            <View style={styles.moduleHeader}>
              <Pressable onPress={() => router.push('/dashboard')} style={styles.backButton}>
                <Text style={styles.backText}>Dashboard</Text>
              </Pressable>
              <Text style={[styles.eyebrow, { color: theme.accent }]}>{content.eyebrow}</Text>
              <Text style={[styles.title, { color: theme.text }]}>{content.title}</Text>
              <Text style={styles.subtitle}>{content.subtitle}</Text>
              <View style={styles.heroPills}>
                {content.stats.map((stat) => (
                  <StatPill key={stat.label} label={stat.label} value={getModuleStatValue(stat.label, fitnessPlan)} accent={theme.accent} />
                ))}
              </View>
            </View>
            <InfoCard
              title="General fitness estimate disclaimer"
              subtitle="These are general fitness estimates, not medical advice."
              accent={theme.accent}
            />

            <View style={styles.section}>
              <SectionHeader title={`${activeCard?.title ?? 'Module'} focus`} hint={PATH_LABELS[selectedPath]} />
              <InfoCard accent={theme.accent}>
                <View style={styles.focusList}>
                  {content.focus.map((item) => (
                    <View key={item} style={styles.focusItem}>
                      <View style={[styles.focusDot, { backgroundColor: theme.accent }]} />
                      <Text style={styles.focusText}>{item}</Text>
                    </View>
                  ))}
                </View>
              </InfoCard>
            </View>

            <View style={styles.section}>
              <SectionHeader title="Today plan" hint="Manual mode for now" />
              <View style={styles.planList}>
                {content.plan.map((item, index) => (
                  <View key={item.title} style={[styles.planCard, { borderColor: theme.medium }]}>
                    <Text style={[styles.planIndex, { color: theme.accent }]}>{index + 1}</Text>
                    <View style={styles.planCopy}>
                      <Text style={styles.planTitle}>{item.title}</Text>
                      <Text style={styles.planDetail}>{item.detail}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </AppShell>
        );
      }}
    </GuardedProfile>
  );
}

function getModuleStatValue(label: string, fitnessPlan: FitnessPlan) {
  const normalizedLabel = label.toLowerCase();

  if (normalizedLabel.includes('calorie') || normalizedLabel.includes('calories')) {
    return String(fitnessPlan.dailyCalorieTarget);
  }

  if (normalizedLabel.includes('protein')) {
    return `${fitnessPlan.proteinTarget}g`;
  }

  if (normalizedLabel.includes('steps')) {
    return String(fitnessPlan.stepGoal);
  }

  if (normalizedLabel.includes('macro')) {
    return `${fitnessPlan.carbsTarget}g carbs`;
  }

  return 'Coming soon';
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
    overflow: 'hidden',
  },
  moduleHeader: {
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginBottom: Spacing.two,
  },
  navActions: {
    flexDirection: 'row',
    gap: Spacing.two,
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
  heroProgress: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.86)',
    marginTop: Spacing.two,
    overflow: 'hidden',
  },
  heroProgressFill: {
    width: '72%',
    height: '100%',
    borderRadius: 999,
  },
  section: {
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  moduleGrid: {
    gap: Spacing.three,
  },
  moduleCard: {
    minHeight: 104,
    borderRadius: Radius.lg,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.96)',
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  moduleIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleIconText: {
    fontSize: 22,
    fontWeight: '900',
  },
  moduleCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  moduleTitle: {
    fontSize: 19,
    fontWeight: '900',
  },
  moduleText: {
    color: Colors.light.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  moduleArrow: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  focusList: {
    gap: Spacing.two,
  },
  focusItem: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  focusDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  focusText: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '800',
  },
  planList: {
    gap: Spacing.three,
  },
  planCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.94)',
    padding: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.three,
  },
  planIndex: {
    width: 28,
    fontSize: 24,
    fontWeight: '900',
  },
  planCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  planTitle: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '900',
  },
  planDetail: {
    color: Colors.light.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
});
