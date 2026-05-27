import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AnimatedEntrance } from '@/components/AnimatedEntrance';
import { AppShell } from '@/components/AppShell';
import { LogoMark } from '@/components/LogoMark';
import { Colors, Spacing } from '@/constants/theme';
import { useAuthSession } from '@/hooks/useAuthSession';

export default function SplashScreen() {
  const { user, profile, loading } = useAuthSession();

  if (loading) {
    return (
      <AppShell scroll={false} style={styles.container}>
        <AnimatedEntrance>
          <View style={styles.logoWrap}>
            <LogoMark size="lg" />
          </View>
        </AnimatedEntrance>
        <AnimatedEntrance delay={90}>
          <Text style={styles.title}>Healthy Minds</Text>
          <Text style={styles.subtitle}>Preparing your transformation space.</Text>
        </AnimatedEntrance>
        <AnimatedEntrance delay={160}>
          <View style={styles.progressRail}>
            <View style={styles.progressFill} />
          </View>
          <ActivityIndicator color={Colors.light.primary} style={styles.loader} />
        </AnimatedEntrance>
      </AppShell>
    );
  }

  if (!user) {
    return <Redirect href="/welcome" />;
  }

  if (!profile?.selectedPath) {
    return <Redirect href="/path-selection" />;
  }

  if (!profile.bodyReport) {
    return <Redirect href="/body-report" />;
  }

  return <Redirect href="/dashboard" />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
  },
  title: {
    color: Colors.light.text,
    fontSize: 34,
    fontWeight: '900',
    marginTop: Spacing.four,
  },
  subtitle: {
    color: Colors.light.muted,
    fontSize: 15,
    marginTop: Spacing.two,
  },
  loader: {
    marginTop: Spacing.four,
  },
  progressRail: {
    width: 180,
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(47,158,102,0.13)',
    marginTop: Spacing.four,
    overflow: 'hidden',
  },
  progressFill: {
    width: '72%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: Colors.light.primary,
  },
});
