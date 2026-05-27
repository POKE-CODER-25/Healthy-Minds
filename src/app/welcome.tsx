import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedEntrance } from '@/components/AnimatedEntrance';
import { AppShell } from '@/components/AppShell';
import { LogoMark } from '@/components/LogoMark';
import { GradientHero, StatPill } from '@/components/PremiumUI';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Colors, Radius, Spacing } from '@/constants/theme';

export default function WelcomeScreen() {
  return (
    <AppShell style={styles.container}>
      <AnimatedEntrance>
      <GradientHero colors={['#ecfdf4', '#ffffff', '#eaf5ff']} style={styles.heroArt}>
        <View style={styles.heroTopline}>
          <View style={styles.brandRow}>
            <LogoMark size="sm" />
            <Text style={styles.brand}>Healthy Minds</Text>
          </View>
          <Text style={styles.badge}>Premium body path</Text>
        </View>
        <View style={styles.ringOuter}>
          <View style={styles.ringInner}>
            <Text style={styles.heroInitials}>HM</Text>
          </View>
        </View>
        <View style={styles.visualCards}>
          <View style={[styles.visualCard, styles.visualCardLift]}>
            <Text style={styles.visualIcon}>Cut</Text>
            <Text style={styles.visualValue}>9.4k</Text>
            <Text style={styles.visualLabel}>steps today</Text>
          </View>
          <View style={styles.visualCard}>
            <Text style={styles.visualIcon}>Fuel</Text>
            <Text style={styles.visualValue}>124g</Text>
            <Text style={styles.visualLabel}>protein rhythm</Text>
          </View>
        </View>
        <View style={styles.heroStats}>
          <StatPill label="days of discipline" value="180" />
        </View>
      </GradientHero>
      </AnimatedEntrance>

      <AnimatedEntrance delay={90}>
        <ScreenHeader
          eyebrow="Healthy Minds"
          title="Train your body with a calmer mind."
          subtitle="A premium wellness and fitness companion for cutting, bulking, health, and advanced physique discipline."
        />
      </AnimatedEntrance>

      <AnimatedEntrance delay={150}>
        <View style={styles.actions}>
          <PrimaryButton label="Create Account" onPress={() => router.push('/signup')} />
          <PrimaryButton label="Login" variant="outline" onPress={() => router.push('/login')} />
        </View>
      </AnimatedEntrance>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'space-between',
    gap: Spacing.four,
  },
  heroArt: {
    minHeight: 340,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  heroTopline: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
    right: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
    alignItems: 'center',
  },
  brand: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '900',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  badge: {
    color: Colors.light.primary,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'uppercase',
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 999,
  },
  ringOuter: {
    width: 210,
    height: 210,
    borderRadius: 999,
    backgroundColor: 'rgba(215,242,226,0.86)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 142,
    height: 142,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInitials: {
    color: Colors.light.primary,
    fontSize: 42,
    fontWeight: '900',
  },
  visualCards: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    bottom: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.two,
  },
  visualCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderRadius: Radius.lg,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.94)',
  },
  visualCardLift: {
    transform: [{ translateY: -14 }],
  },
  visualIcon: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  visualValue: {
    color: Colors.light.text,
    fontSize: 23,
    fontWeight: '900',
    marginTop: Spacing.one,
  },
  visualLabel: {
    color: Colors.light.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  heroStats: {
    position: 'absolute',
    top: 70,
    right: Spacing.three,
  },
  actions: {
    gap: Spacing.three,
  },
});
